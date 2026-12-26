export const SCHEMA_VERSION = 1

export type ShiftCode = 'A' | 'B' | 'C'
export type ShiftRef = { date: string; code: ShiftCode }
export type Priority = 'low' | 'medium' | 'high'
export type IssueStatus = 'open' | 'closed'

type IssueBase = {
  id: string
  lineId: string
  machineName?: string
  originShift: ShiftRef
  createdAt: string
  owner: string
  priority: Priority
  status: IssueStatus
  closedAt?: string
  closingNote?: string
}

export type Issue = IssueBase & (
  | { kind: 'downtime'; reason: string; minutes: number }
  | { kind: 'defect'; defectType: string; quantity: number }
)

export type Acknowledgement = {
  id: string
  issueId: string
  lineId: string
  shift: ShiftRef
  leaderName: string
  acknowledgedAt: string
}

export type ShiftStart = {
  lineId: string
  shift: ShiftRef
  leaderName: string
  startedAt: string
}

export type AppData = {
  schemaVersion: number
  issues: Issue[]
  acknowledgements: Acknowledgement[]
  shiftStarts: ShiftStart[]
}
