import './styles.css'
import { countOpenIssues } from './overview'
import { getShift, shiftHours } from './shift'
import { loadData, resetData, StorageDataError } from './storage'
import type { AppData } from './types'

const lines = [
  { id: 'line-1', name: 'Line 1' },
  { id: 'line-2', name: 'Line 2' },
]

const app = document.querySelector<HTMLDivElement>('#app')
if (!app) throw new Error('App element is missing')

let selectedLine = lines[0].id
let data: AppData | undefined
let message = ''

function render(): void {
  if (!app) return
  const current = getShift(new Date())
  app.replaceChildren()

  const header = document.createElement('header')
  header.className = 'topbar'
  header.innerHTML = '<div class="brand">LineLog</div><p>Shift handover, kept in view.</p>'

  const main = document.createElement('main')
  main.className = 'layout'
  main.innerHTML = `
    <section class="intro">
      <p class="eyebrow">Current shift</p>
      <h1>Shift ${current.code}</h1>
      <p class="shift-time">${shiftHours(current.code)} · ${current.date}</p>
      <p class="subtle">Based on this device's local time.</p>
    </section>
    <section class="card">
      <label for="line">Factory line</label>
      <select id="line"></select>
      <div class="metric"><strong>${data ? countOpenIssues(data, selectedLine) : '—'}</strong><span>Open sample issues</span></div>
      <p class="subtle">Issue logging and shift handover arrive in the next milestone.</p>
    </section>
    <section class="card">
      <h2>Local data</h2>
      <p>Fictional sample records are saved in this browser. They do not sync to other devices.</p>
      <button id="reset" type="button">Reset sample data</button>
      <p id="message" role="status"></p>
    </section>
  `

  const select = main.querySelector<HTMLSelectElement>('#line')!
  for (const line of lines) {
    const option = document.createElement('option')
    option.value = line.id
    option.textContent = line.name
    select.append(option)
  }
  select.value = selectedLine
  select.addEventListener('change', () => {
    selectedLine = select.value
    render()
  })

  main.querySelector<HTMLElement>('#message')!.textContent = message
  main.querySelector<HTMLButtonElement>('#reset')!.addEventListener('click', () => {
    if (!window.confirm('Replace this browser’s LineLog data with fictional sample data?')) return
    try {
      data = resetData(window.localStorage, new Date())
      message = 'Fictional sample data restored.'
    } catch {
      message = 'Could not save sample data in this browser.'
    }
    render()
  })

  app.append(header, main)
}

try {
  data = loadData(window.localStorage, new Date())
} catch (error) {
  message = error instanceof StorageDataError ? error.message : 'Browser storage is unavailable.'
}
render()
