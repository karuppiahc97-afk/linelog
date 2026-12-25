import { describe, expect, it } from 'vitest'
import { getShift, shiftHours } from './shift'

function at(year: number, month: number, day: number, hour: number, minute = 0): Date {
  return new Date(year, month - 1, day, hour, minute)
}

describe('getShift', () => {
  it.each([
    [5, 59, 'C', '2026-01-01'],
    [6, 0, 'A', '2026-01-02'],
    [13, 59, 'A', '2026-01-02'],
    [14, 0, 'B', '2026-01-02'],
    [21, 59, 'B', '2026-01-02'],
    [22, 0, 'C', '2026-01-02'],
    [23, 59, 'C', '2026-01-02'],
  ] as const)('assigns %s:%s to shift %s dated %s', (hour, minute, code, date) => {
    expect(getShift(at(2026, 1, 2, hour, minute))).toEqual({ code, date })
  })

  it('uses the previous year for C after midnight on New Year’s Day', () => {
    expect(getShift(at(2027, 1, 1, 2))).toEqual({ code: 'C', date: '2026-12-31' })
  })

  it('uses the previous month for C at midnight', () => {
    expect(getShift(at(2026, 3, 1, 0))).toEqual({ code: 'C', date: '2026-02-28' })
    expect(getShift(at(2028, 3, 1, 0))).toEqual({ code: 'C', date: '2028-02-29' })
  })

  it('rejects an invalid clock value', () => {
    expect(() => getShift(new Date(Number.NaN))).toThrow('Invalid date')
  })
})

it('shows the hours for each shift', () => {
  expect(shiftHours('A')).toBe('06:00–14:00')
  expect(shiftHours('B')).toBe('14:00–22:00')
  expect(shiftHours('C')).toBe('22:00–06:00')
})
