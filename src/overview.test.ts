import { expect, it } from 'vitest'
import { countOpenIssues } from './overview'
import { createSampleData } from './sampleData'

it('counts only open issues for the selected line', () => {
  const data = createSampleData(new Date(2026, 11, 25, 12))
  expect(countOpenIssues(data, 'line-1')).toBe(1)
  expect(countOpenIssues(data, 'line-2')).toBe(0)
})
