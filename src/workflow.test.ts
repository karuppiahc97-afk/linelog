import { expect, it } from 'vitest'
import { acknowledgeIssue, canStartShift, createIssue, startShift } from './issues'
import { paretoRows } from './pareto'
import { handoverReport } from './report'
import { getShift } from './shift'
import { loadData, resetData, saveData } from './storage'

function memoryStorage(): Storage {
  const values = new Map<string, string>()
  return {
    get length() { return values.size },
    clear() { values.clear() },
    key(index) { return [...values.keys()][index] ?? null },
    getItem(key) { return values.get(key) ?? null },
    removeItem(key) { values.delete(key) },
    setItem(key, value) { values.set(key, value) },
  }
}

it('saves an issue, hands it over, starts the next shift, and resets', () => {
  const storage = memoryStorage()
  const loggedAt = new Date(2026, 0, 1, 22, 30)
  const nextShift = getShift(new Date(2026, 0, 2, 6, 0))
  const initial = loadData(storage, loggedAt)
  const issue = createIssue({ kind: 'downtime', lineId: 'line-2', owner: 'Alex Sample',
    priority: 'high', reason: 'Belt adjustment', minutes: 7 }, getShift(loggedAt), loggedAt, 'new-issue')
  saveData(storage, { ...initial, issues: [...initial.issues, issue] })

  const reloaded = loadData(storage, loggedAt)
  expect(reloaded.issues.find((item) => item.id === 'new-issue')?.originShift).toEqual({ date: '2026-01-01', code: 'C' })
  expect(handoverReport(reloaded, 'line-2', 'Line 2', nextShift)).toContain('Belt adjustment, 7 min')
  expect(paretoRows(reloaded, 'line-2', nextShift, 'downtime')).toEqual([])
  expect(paretoRows(reloaded, 'line-2', issue.originShift, 'downtime')[0].total).toBe(7)
  expect(canStartShift(reloaded, 'line-2', nextShift, 'Sam Sample')).toBe(false)

  const acknowledged = acknowledgeIssue(reloaded, issue.id, 'line-2', nextShift, 'Sam Sample', loggedAt, 'ack-1')
  const started = startShift(acknowledged, 'line-2', nextShift, 'Sam Sample', loggedAt)
  saveData(storage, started)
  expect(loadData(storage, loggedAt).shiftStarts).toHaveLength(1)
  expect(loadData(storage, loggedAt).acknowledgements[0].leaderName).toBe('Sam Sample')

  const reset = resetData(storage, loggedAt)
  expect(reset.issues.some((item) => item.id === 'new-issue')).toBe(false)
  expect(reset.acknowledgements).toEqual([])
  expect(reset.shiftStarts).toEqual([])
})
