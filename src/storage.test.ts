import { describe, expect, it } from 'vitest'
import { createSampleData } from './sampleData'
import { acknowledgeIssue, startShift } from './issues'
import { isAppData, loadData, resetData, saveData, STORAGE_KEY, StorageConflictError, StorageDataError, StorageWriteError } from './storage'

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

const now = new Date(2026, 11, 25, 23, 0)

describe('localStorage data', () => {
  it('seeds empty storage once and returns the same data after reload', () => {
    const storage = memoryStorage()
    const first = loadData(storage, now)
    expect(first.issues).toHaveLength(2)
    expect(loadData(storage, new Date(2027, 0, 1))).toEqual(first)
  })

  it('saves and loads a changed document', () => {
    const storage = memoryStorage()
    const data = createSampleData(now)
    data.issues[0].owner = 'Alex Sample'
    saveData(storage, data)
    expect(loadData(storage, now).issues[0].owner).toBe('Alex Sample')
  })

  it('preserves acknowledgements and shift starts after reload', () => {
    const storage = memoryStorage()
    const data = createSampleData(now)
    const nextShift = { date: '2026-12-26', code: 'A' as const }
    const acknowledged = acknowledgeIssue(data, 'sample-downtime-1', 'line-1', nextShift, 'Sam Sample', now, 'ack-1')
    const started = startShift(acknowledged, 'line-1', nextShift, 'Sam Sample', now)
    saveData(storage, started)
    expect(loadData(storage, now)).toEqual(started)
  })

  it('rejects invalid and unsupported data without overwriting it', () => {
    const storage = memoryStorage()
    for (const raw of ['{bad', '{"schemaVersion":99,"issues":[],"acknowledgements":[],"shiftStarts":[]}', '{}']) {
      storage.setItem(STORAGE_KEY, raw)
      expect(() => loadData(storage, now)).toThrow(StorageDataError)
      expect(storage.getItem(STORAGE_KEY)).toBe(raw)
    }
  })

  it('validates issue fields and dates before saving', () => {
    const storage = memoryStorage()
    const data = createSampleData(now)
    data.issues[0].originShift.date = '2026-02-30'
    expect(isAppData(data)).toBe(false)
    expect(() => saveData(storage, data)).toThrow(StorageDataError)
    expect(storage.getItem(STORAGE_KEY)).toBeNull()
  })

  it('rejects duplicate issue IDs and acknowledgements for a different line', () => {
    const storage = memoryStorage()
    const data = createSampleData(now)
    const duplicate = { ...data, issues: [...data.issues, { ...data.issues[0] }] }
    expect(() => saveData(storage, duplicate)).toThrow(StorageDataError)
    const wrongLine = { ...data, acknowledgements: [{ id: 'ack-1', issueId: data.issues[0].id,
      lineId: 'line-2', leaderName: 'Sam Sample', shift: data.issues[0].originShift,
      acknowledgedAt: now.toISOString() }] }
    expect(() => saveData(storage, wrongLine)).toThrow(StorageDataError)
    const malformedOpen = { ...data, issues: [{ ...data.issues[0], closedAt: 'bad time' }, data.issues[1]] }
    expect(() => saveData(storage, malformedOpen)).toThrow(StorageDataError)
  })

  it('refuses to overwrite a change made in another tab', () => {
    const storage = memoryStorage()
    const firstTab = loadData(storage, now)
    const secondTab = loadData(storage, now)
    const latest = { ...secondTab, issues: [...secondTab.issues, { ...secondTab.issues[0], id: 'new-issue' }] }
    saveData(storage, latest, secondTab)
    expect(() => saveData(storage, { ...firstTab, issues: [] }, firstTab)).toThrow(StorageConflictError)
    expect(loadData(storage, now)).toEqual(latest)
  })

  it('replaces unreadable data only after an explicit reset', () => {
    const storage = memoryStorage()
    storage.setItem(STORAGE_KEY, '{bad')
    const data = resetData(storage, now)
    expect(loadData(storage, now)).toEqual(data)
    expect(data.issues.every((issue) => issue.owner.endsWith('Sample'))).toBe(true)
  })

  it('preserves the last saved document when storage is full', () => {
    const storage = memoryStorage()
    const original = createSampleData(now)
    saveData(storage, original)
    const saved = storage.getItem(STORAGE_KEY)
    const full = { ...storage, setItem: () => { throw new DOMException('Full', 'QuotaExceededError') } }
    const changed = { ...original, issues: [] }
    expect(() => saveData(full, changed)).toThrow(StorageWriteError)
    expect(storage.getItem(STORAGE_KEY)).toBe(saved)
  })

  it('reports a full browser on first load without creating sample data', () => {
    const storage = memoryStorage()
    const full = { ...storage, setItem: () => { throw new DOMException('Full', 'QuotaExceededError') } }
    expect(() => loadData(full, now)).toThrow(StorageWriteError)
    expect(storage.getItem(STORAGE_KEY)).toBeNull()
  })

  it('does not replace saved data when reset fails for lack of space', () => {
    const storage = memoryStorage()
    const original = createSampleData(now)
    saveData(storage, original)
    const full = { ...storage, setItem: () => { throw new DOMException('Full', 'QuotaExceededError') } }
    expect(() => resetData(full, new Date(2027, 0, 1))).toThrow(StorageWriteError)
    expect(loadData(storage, now)).toEqual(original)
  })
})
