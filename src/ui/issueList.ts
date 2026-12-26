import { compareShifts } from '../issues'
import { issueLocation } from '../issueLocation'
import type { AppData, Issue, ShiftRef } from '../types'

function label(issue: Issue): string {
  return issue.kind === 'downtime'
    ? `${issue.reason} · ${issue.minutes} min`
    : `${issue.defectType} · ${issue.quantity} defects`
}

export function issueList(data: AppData, lineId: string, lineName: string, shift: ShiftRef, onClose: (id: string, note: string) => void): HTMLElement {
  const section = document.createElement('section')
  section.className = 'card'
  section.id = 'issues'
  const heading = document.createElement('h2')
  heading.textContent = 'Issues'
  section.append(heading)
  const issues = data.issues.filter((issue) => issue.lineId === lineId && compareShifts(issue.originShift, shift) <= 0)
    .sort((a, b) => Number(b.status === 'open') - Number(a.status === 'open') || b.createdAt.localeCompare(a.createdAt))
  if (!issues.length) {
    const empty = document.createElement('p')
    empty.textContent = 'No issues for this line yet.'
    section.append(empty)
  }
  for (const issue of issues) {
    const card = document.createElement('article')
    card.className = 'issue'
    const title = document.createElement('h3')
    title.textContent = label(issue)
    const detail = document.createElement('p')
    detail.textContent = `${issue.status.toUpperCase()} · ${issue.priority} priority · ${issue.owner}`
    const location = document.createElement('p')
    location.textContent = issueLocation(issue, lineName)
    const origin = document.createElement('p')
    origin.className = 'subtle'
    origin.textContent = `Logged in Shift ${issue.originShift.code}, ${issue.originShift.date}${compareShifts(issue.originShift, shift) < 0 ? ' · Carried forward' : ''}`
    card.append(title, location, detail, origin)
    if (issue.status === 'closed') {
      const note = document.createElement('p')
      note.textContent = `Closing note: ${issue.closingNote}`
      card.append(note)
    } else {
      const form = document.createElement('form')
      form.innerHTML = '<label>Closing note<textarea rows="2" required></textarea></label><button type="submit" class="secondary">Close issue</button>'
      form.querySelector('button')!.setAttribute('aria-label', `Close issue: ${label(issue)}`)
      form.addEventListener('submit', (event) => {
        event.preventDefault()
        onClose(issue.id, form.querySelector('textarea')!.value)
      })
      card.append(form)
    }
    const history = data.acknowledgements.filter((ack) => ack.issueId === issue.id)
    if (history.length) {
      const past = document.createElement('p')
      past.className = 'subtle'
      past.textContent = `Acknowledged: ${history.map((ack) => `${ack.shift.date} ${ack.shift.code} by ${ack.leaderName}`).join('; ')}`
      card.append(past)
    }
    section.append(card)
  }
  return section
}
