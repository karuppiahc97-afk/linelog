import { describe, expect, it } from 'vitest'
import { issueLocation } from './issueLocation'
import { createIssue } from './issues'

describe('issue location', () => {
  it('shows the line and an optional machine, including free-typed text', () => {
    const base = { kind: 'downtime' as const, lineId: 'line-1', owner: 'Alex',
      priority: 'medium' as const, reason: 'Tool change', minutes: 4 }
    const shift = { date: '2026-01-01', code: 'A' as const }
    const now = new Date('2026-01-01T08:00:00Z')
    expect(issueLocation(createIssue(base, shift, now, 'plain'), 'Line 1')).toBe('Line 1')
    const named = createIssue({ ...base, machineName: 'Weld-02' }, shift, now, 'named')
    expect(issueLocation(named, 'Line 1')).toBe('Line 1 · Weld-02')
  })
})
