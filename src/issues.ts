import type { AppData, Issue, Priority, ShiftRef } from './types'

export type IssueInput = {
  lineId: string
  machineName?: string
  owner: string
  priority: Priority
  closingNote?: string
} & (
  | { kind: 'downtime'; reason: string; minutes: number }
  | { kind: 'defect'; defectType: string; quantity: number }
)

const order = { A: 0, B: 1, C: 2 }

export function compareShifts(a: ShiftRef, b: ShiftRef): number {
  return a.date.localeCompare(b.date) || order[a.code] - order[b.code]
}

function required(value: string, label: string): string {
  const trimmed = value.trim()
  if (!trimmed) throw new Error(`${label} is required.`)
  return trimmed
}

export function createIssue(input: IssueInput, shift: ShiftRef, now: Date, id: string): Issue {
  const lineId = required(input.lineId, 'Line')
  const owner = required(input.owner, 'Owner')
  const machineName = input.machineName?.trim()
  required(id, 'Issue ID')
  if (!['low', 'medium', 'high'].includes(input.priority)) throw new Error('Choose a priority.')
  if (Number.isNaN(now.getTime())) throw new Error('Invalid time.')

  const note = input.closingNote?.trim()
  if (input.closingNote !== undefined && !note) throw new Error('Closing note is required.')
  const base = {
    id, lineId, owner, priority: input.priority, originShift: shift,
    ...(machineName ? { machineName } : {}),
    createdAt: now.toISOString(), status: note ? 'closed' as const : 'open' as const,
    ...(note ? { closingNote: note, closedAt: now.toISOString() } : {}),
  }
  if (input.kind === 'downtime') {
    const reason = required(input.reason, 'Reason')
    if (!Number.isFinite(input.minutes) || input.minutes <= 0) throw new Error('Minutes must be greater than zero.')
    return { ...base, kind: 'downtime', reason, minutes: input.minutes }
  }
  const defectType = required(input.defectType, 'Defect type')
  if (!Number.isSafeInteger(input.quantity) || input.quantity <= 0) throw new Error('Quantity must be a positive whole number.')
  return { ...base, kind: 'defect', defectType, quantity: input.quantity }
}

export function closeIssue(data: AppData, issueId: string, note: string, now: Date): AppData {
  const closingNote = required(note, 'Closing note')
  if (Number.isNaN(now.getTime())) throw new Error('Invalid time.')
  const issue = data.issues.find((item) => item.id === issueId)
  if (!issue || issue.status === 'closed') throw new Error('Open issue not found.')
  return {
    ...data,
    issues: data.issues.map((item) => item.id === issueId
      ? { ...item, status: 'closed', closingNote, closedAt: now.toISOString() }
      : item),
  }
}

export function openIssues(data: AppData, lineId: string, shift: ShiftRef): Issue[] {
  return data.issues.filter((issue) => issue.lineId === lineId && issue.status === 'open'
    && compareShifts(issue.originShift, shift) <= 0)
}

export function carriedIssues(data: AppData, lineId: string, shift: ShiftRef): Issue[] {
  return openIssues(data, lineId, shift).filter((issue) => compareShifts(issue.originShift, shift) < 0)
}

export function acknowledgementFor(data: AppData, issueId: string, lineId: string, shift: ShiftRef) {
  for (let index = data.acknowledgements.length - 1; index >= 0; index--) {
    const ack = data.acknowledgements[index]
    if (ack.issueId === issueId && ack.lineId === lineId && compareShifts(ack.shift, shift) === 0) return ack
  }
  return undefined
}

export function shiftStartFor(data: AppData, lineId: string, shift: ShiftRef) {
  return data.shiftStarts.find((start) => start.lineId === lineId && compareShifts(start.shift, shift) === 0)
}

export function acknowledgeIssue(
  data: AppData, issueId: string, lineId: string, shift: ShiftRef,
  leaderName: string, now: Date, id: string,
): AppData {
  const name = required(leaderName, 'Leader name')
  required(id, 'Acknowledgement ID')
  if (Number.isNaN(now.getTime())) throw new Error('Invalid time.')
  if (shiftStartFor(data, lineId, shift)) throw new Error('This shift has already started.')
  if (!openIssues(data, lineId, shift).some((issue) => issue.id === issueId)) throw new Error('Open issue not found for this shift.')
  const ack = { id, issueId, lineId, shift, leaderName: name, acknowledgedAt: now.toISOString() }
  return {
    ...data,
    acknowledgements: [...data.acknowledgements, ack],
  }
}

export function canStartShift(data: AppData, lineId: string, shift: ShiftRef, leaderName: string): boolean {
  const name = leaderName.trim()
  return !!name && !shiftStartFor(data, lineId, shift)
    && openIssues(data, lineId, shift).every((issue) =>
      acknowledgementFor(data, issue.id, lineId, shift)?.leaderName === name)
}

export function startShift(data: AppData, lineId: string, shift: ShiftRef, leaderName: string, now: Date): AppData {
  if (!canStartShift(data, lineId, shift, leaderName)) throw new Error('Acknowledge every open issue before starting.')
  if (Number.isNaN(now.getTime())) throw new Error('Invalid time.')
  return {
    ...data,
    shiftStarts: [...data.shiftStarts, { lineId, shift, leaderName: leaderName.trim(), startedAt: now.toISOString() }],
  }
}
