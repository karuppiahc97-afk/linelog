import { compareShifts } from './issues'
import type { AppData, Issue, ShiftRef } from './types'

export type ParetoRow = { label: string; total: number; cumulativePercent: number }

export function paretoRows(data: AppData, lineId: string, shift: ShiftRef, kind: Issue['kind']): ParetoRow[] {
  const totals = new Map<string, number>()
  for (const issue of data.issues) {
    if (issue.lineId !== lineId || issue.kind !== kind || compareShifts(issue.originShift, shift) !== 0) continue
    const label = issue.kind === 'downtime' ? issue.reason : issue.defectType
    const amount = issue.kind === 'downtime' ? issue.minutes : issue.quantity
    totals.set(label, (totals.get(label) ?? 0) + amount)
  }
  const sorted = [...totals].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  const grandTotal = sorted.reduce((sum, [, amount]) => sum + amount, 0)
  let running = 0
  return sorted.map(([label, total]) => {
    running += total
    return { label, total, cumulativePercent: (running / grandTotal) * 100 }
  })
}
