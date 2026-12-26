import type { Issue } from './types'

export function issueLocation(issue: Issue, lineName: string): string {
  return issue.machineName ? `${lineName} · ${issue.machineName}` : lineName
}
