import { describe, expect, it } from 'vitest'
import { closeIssue, createIssue } from './issues'
import { handoverReport, reportIssues } from './report'
import { createSampleData } from './sampleData'
import type { ShiftRef } from './types'

const A: ShiftRef = { date: '2026-01-01', code: 'A' }
const B: ShiftRef = { date: '2026-01-01', code: 'B' }
const now = new Date('2026-01-01T08:00:00Z')

function data() {
  const base = createSampleData(now)
  return { ...base, issues: [
    createIssue({ kind: 'downtime', lineId: 'line-1', owner: 'Alex', priority: 'high', reason: 'Jam', minutes: 12 }, A, now, 'old-open'),
    createIssue({ kind: 'defect', lineId: 'line-1', owner: 'Sam', priority: 'medium', defectType: 'Label', quantity: 3 }, B, now, 'new-open'),
    createIssue({ kind: 'downtime', lineId: 'line-1', owner: 'Sam', priority: 'low', reason: 'Setup', minutes: 4, closingNote: 'Adjusted' }, B, now, 'new-closed'),
    createIssue({ kind: 'defect', lineId: 'line-2', owner: 'Sam', priority: 'low', defectType: 'Other', quantity: 2 }, B, now, 'other-line'),
  ] }
}

describe('handover report', () => {
  it('includes current and carried open issues, but excludes other lines and old closed issues', () => {
    const closedOld = closeIssue(data(), 'old-open', 'Fixed later', now)
    expect(reportIssues(data(), 'line-1', B).map((issue) => issue.id)).toEqual(['old-open', 'new-open', 'new-closed'])
    expect(reportIssues(closedOld, 'line-1', B).map((issue) => issue.id)).toEqual(['new-open', 'new-closed'])
  })

  it('includes issue details, origin, status, and closing note', () => {
    const text = handoverReport(data(), 'line-1', 'Line 1', B)
    expect(text).toContain('Line 1 — 2026-01-01 Shift B')
    expect(text).toContain('Open for next leader (2)')
    expect(text).toContain('Jam, 12 min; location: Line 1; first logged 2026-01-01 Shift A; owner: Alex; priority: high; status: open')
    expect(text).toContain('Label, quantity 3')
    expect(text).toContain('closing note: Adjusted')
    expect(text).not.toContain('Other, quantity 2')
  })

  it('shows the line and optional machine in the handover text', () => {
    const withMachine = data()
    withMachine.issues[0].machineName = '<Custom Press>'
    const text = handoverReport(withMachine, 'line-1', 'Line 1', B)
    expect(text).toContain('location: Line 1 · <Custom Press>')
    expect(text).toContain('location: Line 1; first logged')
  })

  it('shows an explicit empty state', () => {
    const base = createSampleData(now)
    const empty = { ...base, issues: [] }
    expect(handoverReport(empty, 'line-1', 'Line 1', B)).toContain('Open for next leader (0)\n- None')
  })

  it('keeps a carried issue in an earlier handover after it is closed later', () => {
    const later = new Date(2026, 0, 1, 23, 0)
    const closedLater = closeIssue(data(), 'old-open', 'Repaired guard', later)
    const earlierReport = handoverReport(closedLater, 'line-1', 'Line 1', B)
    expect(earlierReport).toContain('Open for next leader (2)')
    expect(earlierReport).toContain('Jam, 12 min')
    expect(earlierReport).not.toContain('Repaired guard')
    const c: ShiftRef = { date: '2026-01-01', code: 'C' }
    expect(handoverReport(closedLater, 'line-1', 'Line 1', c)).toContain('Repaired guard')
  })
})
