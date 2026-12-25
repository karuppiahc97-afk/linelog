import { describe, expect, it } from 'vitest'
import { acknowledgeIssue, createIssue } from './issues'
import { paretoRows } from './pareto'
import { createSampleData } from './sampleData'
import type { ShiftRef } from './types'

const A: ShiftRef = { date: '2026-01-01', code: 'A' }
const B: ShiftRef = { date: '2026-01-01', code: 'B' }
const now = new Date('2026-01-01T08:00:00Z')

function data() {
  const base = createSampleData(now)
  return { ...base, issues: [
    createIssue({ kind: 'downtime', lineId: 'line-1', owner: 'Sam', priority: 'high', reason: 'Jam', minutes: 20 }, A, now, 'd1'),
    createIssue({ kind: 'downtime', lineId: 'line-1', owner: 'Sam', priority: 'low', reason: 'Jam', minutes: 10 }, A, now, 'd2'),
    createIssue({ kind: 'downtime', lineId: 'line-1', owner: 'Sam', priority: 'low', reason: 'Setup', minutes: 10 }, A, now, 'd3'),
    createIssue({ kind: 'downtime', lineId: 'line-2', owner: 'Sam', priority: 'low', reason: 'Other line', minutes: 50 }, A, now, 'd4'),
    createIssue({ kind: 'defect', lineId: 'line-1', owner: 'Sam', priority: 'low', defectType: 'Label', quantity: 4, closingNote: 'Fixed' }, A, now, 'f1'),
    createIssue({ kind: 'defect', lineId: 'line-1', owner: 'Sam', priority: 'low', defectType: 'Seal', quantity: 2 }, A, now, 'f2'),
  ] }
}

describe('Pareto totals', () => {
  it('groups, sorts, and calculates cumulative percentages', () => {
    expect(paretoRows(data(), 'line-1', A, 'downtime')).toEqual([
      { label: 'Jam', total: 30, cumulativePercent: 75 },
      { label: 'Setup', total: 10, cumulativePercent: 100 },
    ])
    const defects = paretoRows(data(), 'line-1', A, 'defect')
    expect(defects.map(({ label, total }) => ({ label, total }))).toEqual([
      { label: 'Label', total: 4 }, { label: 'Seal', total: 2 },
    ])
    expect(defects[0].cumulativePercent).toBeCloseTo(66.67, 2)
    expect(defects[1].cumulativePercent).toBe(100)
  })

  it('filters by first-logged shift and line, including closed issues', () => {
    expect(paretoRows(data(), 'line-1', B, 'downtime')).toEqual([])
    expect(paretoRows(data(), 'line-2', A, 'downtime')[0].total).toBe(50)
    expect(paretoRows(data(), 'line-1', A, 'defect')[0].label).toBe('Label')
  })

  it('does not double count carried or acknowledged issues', () => {
    const original = data()
    const acknowledged = acknowledgeIssue(original, 'd1', 'line-1', B, 'Alex', now, 'ack-1')
    expect(paretoRows(acknowledged, 'line-1', A, 'downtime')).toEqual(paretoRows(original, 'line-1', A, 'downtime'))
    expect(paretoRows(acknowledged, 'line-1', B, 'downtime')).toEqual([])
  })

  it('sorts equal totals by label and ends at 100 percent', () => {
    const base = data()
    const tied = { ...base, issues: [
      createIssue({ kind: 'downtime', lineId: 'line-1', owner: 'Sam', priority: 'low', reason: 'Zebra', minutes: 5 }, A, now, 'z'),
      createIssue({ kind: 'downtime', lineId: 'line-1', owner: 'Sam', priority: 'low', reason: 'Alpha', minutes: 5 }, A, now, 'a'),
    ] }
    const rows = paretoRows(tied, 'line-1', A, 'downtime')
    expect(rows.map((row) => row.label)).toEqual(['Alpha', 'Zebra'])
    expect(rows.map((row) => row.cumulativePercent)).toEqual([50, 100])
  })
})
