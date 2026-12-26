import { compareShifts } from './issues'
import { issueLocation } from './issueLocation'
import { getShift } from './shift'
import type { AppData, Issue, ShiftRef } from './types'

export function reportIssues(data: AppData, lineId: string, shift: ShiftRef): Issue[] {
  return data.issues.flatMap((issue) => {
    if (issue.lineId !== lineId || compareShifts(issue.originShift, shift) > 0) return []
    const closedShift = issue.closedAt ? getShift(new Date(issue.closedAt)) : undefined
    if (closedShift && compareShifts(closedShift, shift) < 0
      && compareShifts(issue.originShift, shift) < 0) return []
    if (closedShift && compareShifts(closedShift, shift) > 0) {
      return [{ ...issue, status: 'open' as const, closedAt: undefined, closingNote: undefined }]
    }
    return [issue]
  })
}

function issueLine(issue: Issue, lineName: string): string {
  const detail = issue.kind === 'downtime'
    ? `Downtime: ${issue.reason}, ${issue.minutes} min`
    : `Defect: ${issue.defectType}, quantity ${issue.quantity}`
  const origin = `first logged ${issue.originShift.date} Shift ${issue.originShift.code}`
  const note = issue.status === 'closed' ? `; closing note: ${issue.closingNote}` : ''
  return `- ${detail}; location: ${issueLocation(issue, lineName)}; ${origin}; owner: ${issue.owner}; priority: ${issue.priority}; status: ${issue.status}${note}`
}

export function handoverReport(data: AppData, lineId: string, lineName: string, shift: ShiftRef): string {
  const issues = reportIssues(data, lineId, shift)
  const open = issues.filter((issue) => issue.status === 'open')
  const closed = issues.filter((issue) => issue.status === 'closed')
  return [
    `LineLog handover — ${lineName} — ${shift.date} Shift ${shift.code}`,
    '',
    `Open for next leader (${open.length})`,
    ...(open.length ? open.map((issue) => issueLine(issue, lineName)) : ['- None']),
    '',
    `Closed by the end of this shift (${closed.length})`,
    ...(closed.length ? closed.map((issue) => issueLine(issue, lineName)) : ['- None']),
  ].join('\n')
}
