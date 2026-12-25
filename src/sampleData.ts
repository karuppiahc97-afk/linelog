import { getShift } from './shift'
import { SCHEMA_VERSION, type AppData } from './types'

export function createSampleData(now: Date): AppData {
  const shift = getShift(now)
  return {
    schemaVersion: SCHEMA_VERSION,
    issues: [
      {
        id: 'sample-downtime-1',
        lineId: 'line-1',
        kind: 'downtime',
        originShift: shift,
        createdAt: now.toISOString(),
        owner: 'Mira Sample',
        priority: 'high',
        status: 'open',
        reason: 'Conveyor adjustment',
        minutes: 18,
      },
      {
        id: 'sample-defect-1',
        lineId: 'line-1',
        kind: 'defect',
        originShift: shift,
        createdAt: now.toISOString(),
        owner: 'Ravi Sample',
        priority: 'medium',
        status: 'closed',
        closedAt: now.toISOString(),
        closingNote: 'Checked the guide and resumed the run.',
        defectType: 'Label alignment',
        quantity: 4,
      },
    ],
    acknowledgements: [],
    shiftStarts: [],
  }
}
