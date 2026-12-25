import { paretoRows } from '../pareto'
import type { AppData, Issue, ShiftRef } from '../types'

function chart(data: AppData, lineId: string, shift: ShiftRef, kind: Issue['kind']): HTMLElement {
  const section = document.createElement('div')
  section.className = 'chart'
  const heading = document.createElement('h3')
  heading.textContent = kind === 'downtime' ? 'Downtime minutes by reason' : 'Defect quantity by type'
  section.append(heading)
  const rows = paretoRows(data, lineId, shift, kind)
  if (!rows.length) {
    const empty = document.createElement('p')
    empty.className = 'subtle'
    empty.textContent = 'No issues first logged in this shift.'
    section.append(empty)
    return section
  }
  const max = rows[0].total
  for (const row of rows) {
    const item = document.createElement('div')
    item.className = 'bar-row'
    const label = document.createElement('p')
    label.textContent = `${row.label}: ${row.total} · ${Math.round(row.cumulativePercent)}% cumulative`
    const track = document.createElement('div')
    track.className = 'bar-track'
    const fill = document.createElement('div')
    fill.className = 'bar-fill'
    fill.style.width = `${(row.total / max) * 100}%`
    track.append(fill)
    item.append(label, track)
    section.append(item)
  }
  return section
}

export function insights(data: AppData, lineId: string, shift: ShiftRef): HTMLElement {
  const section = document.createElement('section')
  section.className = 'card insights'
  const heading = document.createElement('h2')
  heading.textContent = 'Pareto charts'
  const intro = document.createElement('p')
  intro.className = 'subtle'
  intro.textContent = 'Issues first logged in the selected shift. Each issue counts once.'
  section.append(heading, intro, chart(data, lineId, shift, 'downtime'), chart(data, lineId, shift, 'defect'))
  return section
}
