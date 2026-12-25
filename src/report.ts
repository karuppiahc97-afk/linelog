import { compareShifts } from './issues'
import type { AppData, Issue, ShiftRef } from './types'

export function reportIssues(data: AppData, lineId: string, shift: ShiftRef): Issue[] {
  return data.issues.filter((issue) => issue.lineId === lineId && (
    compareShifts(issue.originShift, shift) === 0
    || (compareShifts(issue.originShift, shift) < 0 && issue.status === 'open')
  ))
}

function issueLine(issue: Issue): string {
  const detail = issue.kind === 'downtime'
    ? `Downtime: ${issue.reason}, ${issue.minutes} min`
    : `Defect: ${issue.defectType}, quantity ${issue.quantity}`
  const origin = `first logged ${issue.originShift.date} Shift ${issue.originShift.code}`
  const note = issue.status === 'closed' ? `; closing note: ${issue.closingNote}` : ''
  return `- ${detail}; ${origin}; owner: ${issue.owner}; priority: ${issue.priority}; status: ${issue.status}${note}`
}

export function handoverReport(data: AppData, lineId: string, lineName: string, shift: ShiftRef): string {
  const issues = reportIssues(data, lineId, shift)
  const open = issues.filter((issue) => issue.status === 'open')
  const closed = issues.filter((issue) => issue.status === 'closed')
  return [
    `LineLog handover — ${lineName} — ${shift.date} Shift ${shift.code}`,
    '',
    `Open for next leader (${open.length})`,
    ...(open.length ? open.map(issueLine) : ['- None']),
    '',
    `Closed issues first logged in this shift (${closed.length})`,
    ...(closed.length ? closed.map(issueLine) : ['- None']),
  ].join('\n')
}
