import type { AppData } from './types'

export function countOpenIssues(data: AppData, lineId: string): number {
  return data.issues.filter((issue) => issue.lineId === lineId && issue.status === 'open').length
}
