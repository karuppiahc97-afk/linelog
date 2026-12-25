import type { ShiftRef } from './types'

function localDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getShift(date: Date): ShiftRef {
  if (Number.isNaN(date.getTime())) throw new Error('Invalid date')

  const hour = date.getHours()
  if (hour >= 6 && hour < 14) return { date: localDate(date), code: 'A' }
  if (hour >= 14 && hour < 22) return { date: localDate(date), code: 'B' }
  if (hour >= 22) return { date: localDate(date), code: 'C' }

  const previousDay = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1)
  return { date: localDate(previousDay), code: 'C' }
}

export function shiftHours(code: ShiftRef['code']): string {
  return { A: '06:00–14:00', B: '14:00–22:00', C: '22:00–06:00' }[code]
}
