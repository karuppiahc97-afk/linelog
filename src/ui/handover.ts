import { handoverReport } from '../report'
import type { AppData, ShiftRef } from '../types'

export function handover(data: AppData, lineId: string, lineName: string, shift: ShiftRef): HTMLElement {
  const section = document.createElement('section')
  section.className = 'card handover'
  section.id = 'handover'
  section.innerHTML = '<h2>Handover report</h2><p class="subtle">For the selected line and shift.</p>'
  const report = handoverReport(data, lineId, lineName, shift)
  const preview = document.createElement('pre')
  preview.id = 'handover-report'
  preview.textContent = report
  const actions = document.createElement('div')
  actions.className = 'report-actions'
  const copy = document.createElement('button')
  copy.type = 'button'
  copy.textContent = 'Copy report'
  const print = document.createElement('button')
  print.type = 'button'
  print.className = 'secondary'
  print.textContent = 'Print report'
  const status = document.createElement('p')
  status.setAttribute('role', 'status')
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(report)
      status.textContent = 'Report copied.'
    } catch {
      status.textContent = 'Copy failed. Select the report text below and copy it manually.'
    }
  })
  print.addEventListener('click', () => window.print())
  actions.append(copy, print)
  section.append(actions, status, preview)
  return section
}
