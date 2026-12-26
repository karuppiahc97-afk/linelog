import { describe, expect, it } from 'vitest'
import { acknowledgeIssue, canStartShift, carriedIssues, closeIssue, compareShifts, createIssue, openIssues, startShift } from './issues'
import { createSampleData } from './sampleData'
import type { AppData, ShiftRef } from './types'

const A: ShiftRef = { date: '2026-01-01', code: 'A' }
const B: ShiftRef = { date: '2026-01-01', code: 'B' }
const C: ShiftRef = { date: '2026-01-01', code: 'C' }
const nextA: ShiftRef = { date: '2026-01-02', code: 'A' }
const now = new Date('2026-01-01T08:00:00Z')

function empty(): AppData {
  const data = createSampleData(now)
  return { ...data, issues: [] }
}

function downtime() {
  return createIssue({ kind: 'downtime', lineId: 'line-1', owner: ' Alex ', priority: 'high',
    reason: ' Jam ', minutes: 12 }, A, now, 'issue-1')
}

describe('issue creation and closing', () => {
  it('creates a trimmed open downtime issue under its first shift', () => {
    expect(downtime()).toMatchObject({ kind: 'downtime', owner: 'Alex', reason: 'Jam',
      minutes: 12, status: 'open', originShift: A })
  })

  it('creates a defect closed on the spot with a note', () => {
    const issue = createIssue({ kind: 'defect', lineId: 'line-1', owner: 'Sam', priority: 'low',
      defectType: 'Label', quantity: 3, closingNote: ' Adjusted guide. ' }, A, now, 'issue-2')
    expect(issue).toMatchObject({ kind: 'defect', quantity: 3, status: 'closed', closingNote: 'Adjusted guide.' })
  })

  it('keeps an optional free-typed machine name and omits a blank one', () => {
    const named = createIssue({ kind: 'downtime', lineId: 'line-1', machineName: ' Custom Press ',
      owner: 'Alex', priority: 'medium', reason: 'Machine breakdown', minutes: 9 }, A, now, 'named')
    expect(named.machineName).toBe('Custom Press')
    const unnamed = createIssue({ kind: 'downtime', lineId: 'line-1', machineName: '  ',
      owner: 'Alex', priority: 'medium', reason: 'Machine breakdown', minutes: 9 }, A, now, 'unnamed')
    expect(unnamed).not.toHaveProperty('machineName')
  })

  it('rejects missing details and non-positive measures', () => {
    expect(() => createIssue({ kind: 'downtime', lineId: 'line-1', owner: '', priority: 'high', reason: 'Jam', minutes: 2 }, A, now, 'x')).toThrow()
    expect(() => createIssue({ kind: 'downtime', lineId: 'line-1', owner: 'Sam', priority: 'high', reason: '', minutes: 2 }, A, now, 'x')).toThrow()
    expect(() => createIssue({ kind: 'downtime', lineId: 'line-1', owner: 'Sam', priority: 'high', reason: 'Jam', minutes: 0 }, A, now, 'x')).toThrow()
    expect(() => createIssue({ kind: 'downtime', lineId: 'line-1', owner: 'Sam', priority: 'high', reason: 'Jam', minutes: Number.POSITIVE_INFINITY }, A, now, 'x')).toThrow()
    expect(() => createIssue({ kind: 'defect', lineId: 'line-1', owner: 'Sam', priority: 'high', defectType: 'Label', quantity: 1.5 }, A, now, 'x')).toThrow()
    expect(() => createIssue({ kind: 'defect', lineId: 'line-1', owner: 'Sam', priority: 'high', defectType: 'Label', quantity: 0 }, A, now, 'x')).toThrow()
    expect(() => createIssue({ kind: 'defect', lineId: 'line-1', owner: 'Sam', priority: 'high', defectType: 'Label', quantity: Number.MAX_SAFE_INTEGER + 1 }, A, now, 'x')).toThrow()
    expect(() => createIssue({ kind: 'defect', lineId: 'line-1', owner: 'Sam', priority: 'high', defectType: 'Label', quantity: 1, closingNote: ' ' }, A, now, 'x')).toThrow('Closing note')
  })

  it('requires a closing note and preserves the original issue', () => {
    const data = { ...empty(), issues: [downtime()] }
    expect(() => closeIssue(data, 'issue-1', ' ', now)).toThrow('Closing note')
    const closed = closeIssue(data, 'issue-1', ' Repaired belt ', now)
    expect(closed.issues[0]).toMatchObject({ status: 'closed', closingNote: 'Repaired belt', originShift: A })
    expect(data.issues[0].status).toBe('open')
    expect(() => closeIssue(closed, 'issue-1', 'Again', now)).toThrow()
  })
})

describe('carry-forward', () => {
  it('orders shifts across days and carries one original issue through each later shift', () => {
    const data = { ...empty(), issues: [downtime()] }
    expect(compareShifts(C, nextA)).toBeLessThan(0)
    expect(carriedIssues(data, 'line-1', A)).toHaveLength(0)
    for (const shift of [B, C, nextA]) {
      expect(carriedIssues(data, 'line-1', shift).map((issue) => issue.id)).toEqual(['issue-1'])
    }
    expect(data.issues).toHaveLength(1)
    expect(carriedIssues(data, 'line-2', B)).toHaveLength(0)
    expect(carriedIssues(closeIssue(data, 'issue-1', 'Fixed', now), 'line-1', nextA)).toHaveLength(0)
  })

  it('does not show future issues in an earlier shift', () => {
    const data = { ...empty(), issues: [{ ...downtime(), originShift: C }] }
    expect(openIssues(data, 'line-1', B)).toHaveLength(0)
  })

  it('carries a Shift C issue into the next day without changing its origin', () => {
    const c = { date: '2026-01-01', code: 'C' as const }
    const next = { date: '2026-01-02', code: 'A' as const }
    const issue = { ...downtime(), originShift: c }
    const data = { ...empty(), issues: [issue] }
    expect(carriedIssues(data, 'line-1', next)).toEqual([issue])
    expect(data.issues[0].originShift).toEqual(c)
  })
})

describe('acknowledgement and shift start', () => {
  it('blocks without a name or acknowledgement, then starts after acknowledgement', () => {
    const data = { ...empty(), issues: [downtime()] }
    expect(canStartShift(data, 'line-1', B, '')).toBe(false)
    expect(canStartShift(data, 'line-1', B, 'Sam')).toBe(false)
    expect(() => startShift(data, 'line-1', B, 'Sam', now)).toThrow()
    const acknowledged = acknowledgeIssue(data, 'issue-1', 'line-1', B, ' Sam ', now, 'ack-1')
    expect(acknowledged.acknowledgements[0]).toMatchObject({ leaderName: 'Sam', shift: B, acknowledgedAt: now.toISOString() })
    expect(canStartShift(acknowledged, 'line-1', B, 'Sam')).toBe(true)
    expect(canStartShift(acknowledged, 'line-1', B, 'Other')).toBe(false)
    const started = startShift(acknowledged, 'line-1', B, 'Sam', now)
    expect(started.shiftStarts[0]).toMatchObject({ lineId: 'line-1', shift: B, leaderName: 'Sam' })
    expect(canStartShift(started, 'line-1', B, 'Sam')).toBe(false)
    expect(() => acknowledgeIssue(started, 'issue-1', 'line-1', B, 'Sam', now, 'ack-2')).toThrow()
  })

  it('requires a new acknowledgement in each new shift and retains corrections', () => {
    const data = { ...empty(), issues: [downtime()] }
    const b = acknowledgeIssue(data, 'issue-1', 'line-1', B, 'Sam', now, 'ack-1')
    const repeated = acknowledgeIssue(b, 'issue-1', 'line-1', B, 'Alex', now, 'ack-2')
    expect(repeated.acknowledgements).toHaveLength(2)
    expect(repeated.acknowledgements[0]).toMatchObject({ id: 'ack-1', leaderName: 'Sam', acknowledgedAt: now.toISOString() })
    expect(repeated.acknowledgements[1]).toMatchObject({ id: 'ack-2', leaderName: 'Alex' })
    expect(canStartShift(repeated, 'line-1', B, 'Sam')).toBe(false)
    expect(canStartShift(repeated, 'line-1', B, 'Alex')).toBe(true)
    expect(canStartShift(repeated, 'line-1', C, 'Alex')).toBe(false)
    const c = acknowledgeIssue(repeated, 'issue-1', 'line-1', C, 'Alex', now, 'ack-3')
    expect(c.acknowledgements).toHaveLength(3)
    expect(canStartShift(c, 'line-1', C, 'Alex')).toBe(true)
  })

  it('allows a named leader to start a shift with zero open issues', () => {
    const data = empty()
    expect(canStartShift(data, 'line-2', B, '')).toBe(false)
    expect(canStartShift(data, 'line-2', B, 'Sam')).toBe(true)
    expect(startShift(data, 'line-2', B, 'Sam', now).shiftStarts).toHaveLength(1)
  })

  it('rejects acknowledgement for another line or a closed issue', () => {
    const data = { ...empty(), issues: [downtime()] }
    expect(() => acknowledgeIssue(data, 'issue-1', 'line-2', B, 'Sam', now, 'ack')).toThrow()
    expect(() => acknowledgeIssue(closeIssue(data, 'issue-1', 'Fixed', now), 'issue-1', 'line-1', B, 'Sam', now, 'ack')).toThrow()
  })

  it('does not require acknowledgement after an issue is closed', () => {
    const data = { ...empty(), issues: [downtime()] }
    const closed = closeIssue(data, 'issue-1', 'Repaired', now)
    expect(canStartShift(closed, 'line-1', B, 'Sam')).toBe(true)
  })
})
