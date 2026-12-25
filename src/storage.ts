import { createSampleData } from './sampleData'
import { SCHEMA_VERSION, type AppData } from './types'

export const STORAGE_KEY = 'linelog:v1'

export class StorageDataError extends Error {
  constructor() {
    super('Saved LineLog data is unreadable. It has not been changed. Reset it only if you want to replace it with fictional sample data.')
  }
}

export class StorageWriteError extends Error {
  constructor() {
    super('Could not save LineLog data. Browser storage may be full or unavailable. Free space and try again; the previous saved data was not changed.')
  }
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function timestamp(value: unknown): value is string {
  return text(value) && !Number.isNaN(Date.parse(value))
}

function shift(value: unknown): boolean {
  if (!record(value) || !text(value.date)) return false
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value.date)) return false
  const date = new Date(`${value.date}T12:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value.date
    && ['A', 'B', 'C'].includes(String(value.code))
}

function issue(value: unknown): boolean {
  if (!record(value)) return false
  if (![value.id, value.lineId, value.owner].every(text)) return false
  if (!shift(value.originShift) || !timestamp(value.createdAt)) return false
  if (!['low', 'medium', 'high'].includes(String(value.priority))) return false
  if (value.status !== 'open' && value.status !== 'closed') return false
  if (value.status === 'closed' && (!timestamp(value.closedAt) || !text(value.closingNote))) return false
  if (value.kind === 'downtime') {
    return text(value.reason) && typeof value.minutes === 'number' && Number.isFinite(value.minutes) && value.minutes > 0
  }
  if (value.kind === 'defect') {
    return text(value.defectType) && typeof value.quantity === 'number'
      && Number.isInteger(value.quantity) && value.quantity > 0
  }
  return false
}

function acknowledgement(value: unknown): boolean {
  return record(value) && [value.id, value.issueId, value.lineId, value.leaderName].every(text)
    && shift(value.shift) && timestamp(value.acknowledgedAt)
}

function shiftStart(value: unknown): boolean {
  return record(value) && [value.lineId, value.leaderName].every(text)
    && shift(value.shift) && timestamp(value.startedAt)
}

export function isAppData(value: unknown): value is AppData {
  return record(value) && value.schemaVersion === SCHEMA_VERSION
    && Array.isArray(value.issues) && value.issues.every(issue)
    && Array.isArray(value.acknowledgements) && value.acknowledgements.every(acknowledgement)
    && Array.isArray(value.shiftStarts) && value.shiftStarts.every(shiftStart)
}

export function saveData(storage: Storage, data: AppData): void {
  if (!isAppData(data)) throw new StorageDataError()
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    throw new StorageWriteError()
  }
}

export function loadData(storage: Storage, now: Date): AppData {
  const saved = storage.getItem(STORAGE_KEY)
  if (saved === null) {
    const sample = createSampleData(now)
    saveData(storage, sample)
    return sample
  }
  try {
    const parsed: unknown = JSON.parse(saved)
    if (isAppData(parsed)) return parsed
  } catch {
    // Leave unreadable data untouched so the user can choose whether to reset it.
  }
  throw new StorageDataError()
}

export function resetData(storage: Storage, now: Date): AppData {
  const sample = createSampleData(now)
  saveData(storage, sample)
  return sample
}
