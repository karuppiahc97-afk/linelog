import { describe, expect, it } from 'vitest'
import { ISSUE_TEMPLATES } from './issueTemplates'

describe('issue templates', () => {
  it('offers the requested downtime and defect reasons with no preset amount', () => {
    expect(ISSUE_TEMPLATES.map(({ label, kind, reason }) => [label, kind, reason])).toEqual([
      ['Machine breakdown', 'downtime', 'Machine breakdown'],
      ['Material shortage', 'downtime', 'Material shortage'],
      ['Tool change', 'downtime', 'Tool change'],
      ['Power failure', 'downtime', 'Power failure'],
      ['Quality check hold', 'downtime', 'Quality check hold'],
      ['Dimension out of tolerance', 'defect', 'Dimension out of tolerance'],
      ['Surface scratch', 'defect', 'Surface scratch'],
      ['Weld defect', 'defect', 'Weld defect'],
    ])
    expect(ISSUE_TEMPLATES.every((template) => !('minutes' in template) && !('quantity' in template))).toBe(true)
  })
})
