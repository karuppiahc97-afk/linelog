import type { Issue } from './types'

export type IssueTemplate = {
  label: string
  kind: Issue['kind']
  reason: string
}

export const ISSUE_TEMPLATES: readonly IssueTemplate[] = [
  { label: 'Machine breakdown', kind: 'downtime', reason: 'Machine breakdown' },
  { label: 'Material shortage', kind: 'downtime', reason: 'Material shortage' },
  { label: 'Tool change', kind: 'downtime', reason: 'Tool change' },
  { label: 'Power failure', kind: 'downtime', reason: 'Power failure' },
  { label: 'Quality check hold', kind: 'downtime', reason: 'Quality check hold' },
  { label: 'Dimension out of tolerance', kind: 'defect', reason: 'Dimension out of tolerance' },
  { label: 'Surface scratch', kind: 'defect', reason: 'Surface scratch' },
  { label: 'Weld defect', kind: 'defect', reason: 'Weld defect' },
]
