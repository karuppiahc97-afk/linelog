import './styles.css'
import { COMPANY_NAME } from './config'
import { acknowledgeIssue, acknowledgementFor, canStartShift, closeIssue, createIssue, openIssues, shiftStartFor, startShift, type IssueInput } from './issues'
import { getShift, shiftHours } from './shift'
import { loadData, resetData, saveData, StorageDataError } from './storage'
import type { AppData, ShiftRef } from './types'
import { issueForm } from './ui/issueForm'
import { issueList } from './ui/issueList'
import { handover } from './ui/handover'
import { insights } from './ui/insights'

const lines = [
  { id: 'line-1', name: 'Line 1' },
  { id: 'line-2', name: 'Line 2' },
]
const app = document.querySelector<HTMLDivElement>('#app')
if (!app) throw new Error('App element is missing')

let selectedLine = lines[0].id
let selectedShift: ShiftRef = getShift(new Date())
let leaderName = ''
let data: AppData | undefined
let message = ''

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'The change could not be saved.'
}

function update(next: AppData, success: string, nextShift?: ShiftRef): void {
  saveData(window.localStorage, next, data)
  if (nextShift) selectedShift = nextShift
  data = next
  message = success
  render()
}

function renderStartSection(currentData: AppData): HTMLElement {
  const section = document.createElement('section')
  section.className = 'card'
  section.id = 'start-shift'
  section.innerHTML = '<h2>Start shift</h2><p class="subtle">Every open issue needs a fresh acknowledgement for this shift.</p>'
  const started = shiftStartFor(currentData, selectedLine, selectedShift)
  if (started) {
    const status = document.createElement('p')
    status.textContent = `Started by ${started.leaderName} at ${new Date(started.startedAt).toLocaleString()}.`
    section.append(status)
    return section
  }

  const label = document.createElement('label')
  label.htmlFor = 'leader-name'
  label.textContent = 'Incoming leader name'
  const name = document.createElement('input')
  name.id = 'leader-name'
  name.autocomplete = 'name'
  name.value = leaderName
  const list = document.createElement('div')
  list.className = 'ack-list'
  const issues = openIssues(currentData, selectedLine, selectedShift)
  for (const issue of issues) {
    const row = document.createElement('div')
    row.className = 'ack-row'
    const detail = document.createElement('p')
    detail.textContent = issue.kind === 'downtime'
      ? `${issue.reason} · ${issue.minutes} min · ${issue.owner}`
      : `${issue.defectType} · ${issue.quantity} defects · ${issue.owner}`
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'secondary'
    const refresh = () => {
      const ack = acknowledgementFor(currentData, issue.id, selectedLine, selectedShift)
      button.textContent = ack?.leaderName === name.value.trim() ? 'Acknowledged ✓' : 'Acknowledge'
      button.setAttribute('aria-label', `${button.textContent}: ${detail.textContent}`)
      button.disabled = !name.value.trim() || ack?.leaderName === name.value.trim()
    }
    button.addEventListener('click', () => {
      try {
        leaderName = name.value
        update(acknowledgeIssue(currentData, issue.id, selectedLine, selectedShift, leaderName, new Date(), crypto.randomUUID()), 'Issue acknowledged.')
      } catch (error) {
        message = errorMessage(error)
        render()
      }
    })
    row.append(detail, button)
    list.append(row)
    refresh()
    name.addEventListener('input', refresh)
  }
  const start = document.createElement('button')
  start.type = 'button'
  start.textContent = 'Start shift'
  start.disabled = !canStartShift(currentData, selectedLine, selectedShift, leaderName)
  name.addEventListener('input', () => {
    leaderName = name.value
    start.disabled = !canStartShift(currentData, selectedLine, selectedShift, leaderName)
  })
  start.addEventListener('click', () => {
    try {
      update(startShift(currentData, selectedLine, selectedShift, name.value, new Date()), 'Shift started.')
    } catch (error) {
      message = errorMessage(error)
      render()
    }
  })
  if (!issues.length) {
    const empty = document.createElement('p')
    empty.textContent = 'No open issues. Enter a name to start.'
    list.append(empty)
  }
  section.append(label, name, list, start)
  return section
}

function render(): void {
  if (!app) return
  const current = getShift(new Date())
  app.replaceChildren()

  const header = document.createElement('header')
  header.className = 'topbar'
  header.innerHTML = '<div class="brand">LineLog</div><p>Shift handover, kept in view.</p>'
  const company = document.createElement('p')
  company.className = 'company-name'
  company.textContent = COMPANY_NAME
  header.prepend(company)
  const main = document.createElement('main')
  main.className = 'layout'
  main.innerHTML = `
    <section class="intro">
      <p class="eyebrow">Current device shift</p>
      <h1>Shift ${current.code}</h1>
      <p class="shift-time">${shiftHours(current.code)} · ${current.date}</p>
      <p class="subtle">New issues are logged under this shift. Use the controls below to review another shift.</p>
      <nav class="quick-links" aria-label="Quick actions">
        <a href="#log-issue">Log issue</a><a href="#handover">Handover</a><a href="#start-shift">Start shift</a>
      </nav>
    </section>
    <section class="card context">
      <label for="line">Factory line</label><select id="line"></select>
      <label for="shift-date">Review shift date</label><input id="shift-date" type="date" />
      <label for="shift-code">Review shift</label>
      <select id="shift-code"><option>A</option><option>B</option><option>C</option></select>
      <button id="current-shift" type="button" class="secondary">Use current shift</button>
      <p id="open-count" class="metric"></p>
      <p id="message" role="status"></p>
    </section>
  `
  const line = main.querySelector<HTMLSelectElement>('#line')!
  for (const item of lines) {
    const option = document.createElement('option')
    option.value = item.id
    option.textContent = item.name
    line.append(option)
  }
  line.value = selectedLine
  line.addEventListener('change', () => { selectedLine = line.value; leaderName = ''; render() })
  const date = main.querySelector<HTMLInputElement>('#shift-date')!
  date.value = selectedShift.date
  date.addEventListener('change', () => {
    if (date.value) { selectedShift = { ...selectedShift, date: date.value }; leaderName = ''; render() }
  })
  const code = main.querySelector<HTMLSelectElement>('#shift-code')!
  code.value = selectedShift.code
  code.addEventListener('change', () => {
    selectedShift = { ...selectedShift, code: code.value as ShiftRef['code'] }
    leaderName = ''
    render()
  })
  main.querySelector<HTMLButtonElement>('#current-shift')!.addEventListener('click', () => {
    selectedShift = getShift(new Date())
    leaderName = ''
    render()
  })
  main.querySelector<HTMLElement>('#open-count')!.textContent = data
    ? `${openIssues(data, selectedLine, selectedShift).length} open issues for this shift`
    : 'Data unavailable'
  main.querySelector<HTMLElement>('#message')!.textContent = message

  if (data) {
    main.append(
      issueForm((input: IssueInput) => {
        try {
          const now = new Date()
          const currentShift = getShift(now)
          const issue = createIssue({ ...input, lineId: selectedLine }, currentShift, now, crypto.randomUUID())
          update({ ...data!, issues: [...data!.issues, issue] }, 'Issue saved.', currentShift)
        } catch (error) { return errorMessage(error) }
      }),
      issueList(data, selectedLine, lines.find((line) => line.id === selectedLine)!.name, selectedShift, (id, note) => {
        try { update(closeIssue(data!, id, note, new Date()), 'Issue closed.') }
        catch (error) { message = errorMessage(error); render() }
      }),
      renderStartSection(data),
      handover(data, selectedLine, lines.find((line) => line.id === selectedLine)!.name, selectedShift),
      insights(data, selectedLine, selectedShift),
    )
  }

  const local = document.createElement('section')
  local.className = 'card'
  local.innerHTML = '<h2>Local data</h2><p>Fictional sample records stay in this browser. They do not sync to other devices.</p><button id="reset" type="button" class="secondary">Reset sample data</button>'
  local.querySelector('button')!.addEventListener('click', () => {
    if (!window.confirm('Replace this browser’s LineLog data with fictional sample data?')) return
    const previousName = leaderName
    try {
      const now = new Date()
      const restored = resetData(window.localStorage, now)
      leaderName = ''
      selectedShift = getShift(now)
      data = restored
      message = 'Fictional sample data restored.'
      render()
    }
    catch (error) { leaderName = previousName; message = errorMessage(error); render() }
  })
  main.append(local)
  app.append(header, main)
}

try { data = loadData(window.localStorage, new Date()) }
catch (error) { message = error instanceof StorageDataError ? error.message : errorMessage(error) }
render()
