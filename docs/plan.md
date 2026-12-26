# LineLog: two-day delivery plan

## Build approach

Ship a static, mobile-first single-page app with TypeScript, Vite, and Vitest. Use plain browser DOM APIs and CSS; no UI, chart, state, or date library is needed for this scope. Store one versioned document in browser localStorage. Build with Vite's repository base path for GitHub Pages, then publish the `dist` output. Keep all business calculations in pure modules that the UI calls.

## Screens and flow

Use a narrow, single-column layout on phones, large touch targets, labeled fields, and a persistent line/shift context at the top. Wider screens may use two columns without changing the flow.

1. **Line and shift home:** show the selected line, shift code and date, whether that shift has started, open-issue count, and clear actions for Log issue, Handover, and Start shift. Show any carry-forward issues prominently.
2. **Log issue:** choose Downtime or Defect; enter reason and positive minutes or type and positive quantity; set owner and priority. Default to open. Closing immediately requires a closing note. Save returns to the issue list with confirmation.
3. **Issue list and detail:** group open issues before closed ones; show origin shift, owner, priority, and status. Allow closure with a required note. Show acknowledgement history on the detail view.
4. **Handover:** preview a readable report for the selected line/shift; Copy and Print are visible one-tap actions. The report includes new issues and unresolved issues that the next leader must see.
5. **Start shift:** enter incoming leader name; display every issue currently open on that line with an acknowledgement control for each. Show progress and keep Start shift disabled until all are acknowledged. With no open issues, a name alone enables Start shift. The started state is visible on return to home.
6. **Insights and data:** show two compact Pareto charts. Put fictional sample data and Reset under a clearly labeled data section, with confirmation before reset.

The primary path on a shared device is: outgoing leader logs an issue → creates handover → incoming leader opens the next shift → enters name → acknowledges each open issue → starts shift.

## Data model

Persist a single `AppData` object with `schemaVersion`, `issues`, `acknowledgements`, and `shiftStarts`. Generate stable IDs with the browser crypto API. Keep dates as local calendar strings (`YYYY-MM-DD`) and timestamps as ISO strings; derive shift identity from a line ID, shift code, and shift start date. Store no real-world people or production data in seed records.

| Record | Required fields | Notes |
| --- | --- | --- |
| `Issue` | `id`, `lineId`, `kind`, `originShift` (`date`, `code`), `createdAt`, `owner`, `priority`, `status` | One record per downtime or defect. A downtime issue adds `reason` and `minutes`; a defect adds `defectType` and `quantity`. A closed issue has `closedAt` and non-empty `closingNote`. |
| `Acknowledgement` | `id`, `issueId`, `lineId`, `shift` (`date`, `code`), `leaderName`, `acknowledgedAt` | One acknowledgement per issue per shift. Later shifts create new records; they do not overwrite prior acknowledgements. |
| `ShiftStart` | `lineId`, `shift` (`date`, `code`), `leaderName`, `startedAt` | One start record per line and shift. The typed name is a record, not authentication. |

`priority` uses a small fixed set (low, medium, high). The line selector can use a short fictional fixed list for the first release. The storage module validates the schema before use and offers a clear recovery path if browser data is unreadable. It must never silently replace unreadable user data with sample data.

## Rules to keep in pure logic

- **Shift assignment:** A is 06:00–13:59, B is 14:00–21:59, and C is 22:00–05:59. At 00:00–05:59, C's date is the previous local calendar day. At 06:00, 14:00, and 22:00, the new shift starts. Thus 02:00 on 2 January is C dated 1 January.
- **Carry-forward:** for a line and shift, show every issue on that line whose status is open and whose origin shift precedes the selected shift. Carrying forward is a view of the same issue, never a copied record. Closing it removes it from subsequent open lists. The original shift/date never changes.
- **Acknowledgement and start gate:** save a trimmed, non-empty incoming leader name and timestamp for each acknowledgement. Before starting the selected shift, require an acknowledgement for every issue currently open on that line, including any logged in that shift before Start shift. Revisit/reload retains the records. A new shift requires new acknowledgements for issues still open. With zero open issues, only a name is required. Issues logged after that shift starts do not retroactively block it.
- **Closing:** require a non-empty closing note; preserve the issue and its acknowledgement history for reports and charts.
- **Pareto:** group each issue once by reason or defect type, sum its original minutes or quantity, sort descending, and show the cumulative percentage. Acknowledgements and carry-forward never change totals. Filter by origin shift when a shift is selected.
- **Report:** build text and print content from the same selected line/shift data. Include origin shift for carried issues, current status, owner, priority, issue values, and closing note when present. Copy uses the Clipboard API with an understandable failure message; Print uses browser print styles.
- **Reset:** after confirmation, replace the stored document with fictional sample data and refresh the view.

## File structure

```text
index.html
vite.config.ts              # GitHub Pages base path
src/
  main.ts                   # app entry and screen navigation
  types.ts                  # record types and schema version
  shift.ts                  # shift/date calculations
  issues.ts                 # validation, carry-forward, closing, start gate
  pareto.ts                 # chart totals and cumulative percentages
  report.ts                 # handover content
  storage.ts                # localStorage load/save/reset and validation
  sampleData.ts             # fictional records only
  ui/                       # small DOM rendering and form modules
  styles.css                # mobile-first and print rules
  shift.test.ts
  issues.test.ts
  pareto.test.ts
  report.test.ts
  storage.test.ts
```

Keep functions small and avoid putting shift calculations, totals, or eligibility rules inside event handlers. Add Vitest cases for every logic module, including validation and failure paths.

## Milestones

| Milestone | Delivery | Acceptance checks and tests |
| --- | --- | --- |
| 1. Foundation (Day 1, first half) | Vite/TypeScript/Vitest setup; types, shift calculation, storage, fictional seed data; phone layout shell. | App opens on a phone-sized viewport and reload preserves data. Tests cover all shift boundaries, C across midnight and year change, storage round-trip, invalid data, and reset. |
| 2. Core handover (Day 1, second half) | Issue form/list, close action, carry-forward, acknowledgement, Start shift gate. | Log both kinds, close immediately or later with a note, move through A/B/C, and verify open issues persist. Tests cover input rules, line isolation, no duplicate carry-forward, repeat acknowledgement in new shifts, zero-open start, and blocked start with missing name or acknowledgement. |
| 3. Reports and insights (Day 2, first half) | Copy/print report and two Pareto charts. | Report contains current and carried issues; copy and print work in browser. Charts show one contribution per issue and correct descending totals. Tests cover report selection, grouping, sort order, cumulative percentages, and carry-forward without double counting. |
| 4. Ship check (Day 2, second half) | GitHub Pages build/deploy, mobile review, reset and end-to-end walkthrough. | Static site opens at its Pages URL; no backend calls or secrets. On the shared device, time a first-time user logging an issue, handing over, and acknowledging it in under two minutes. Check reload, C after midnight, print layout, copy feedback, sample data, and reset. Run all Vitest tests and the production build. |

## Risks and cuts

- **Storage loss or corruption:** shared-browser localStorage can be cleared. Show a brief local-only limitation near the data controls; validate reads and avoid silent data replacement.
- **Wrong device time:** C attribution can be wrong if the shared device clock is wrong. Display the computed shift/date before saving and include boundary tests.
- **Identity is self-entered:** the name is an audit note only. Label it plainly; do not imply authentication.
- **Two-day schedule:** finish the carry-forward and start gate before visual polish. If time runs short, cut optional filters, animations, chart decoration, and extra sample records first. Use simple accessible bars for Pareto and plain print CSS. Keep both charts, copy/print, reset, and the core handover path.
- **Deployment path:** GitHub Pages may serve under a repository subpath. Check Vite's base setting and open the deployed site before calling it shipped.

## Follow-up: issue templates and machine names

- Keep `XYZ Manufacturing` in one config constant and render it as plain text in the header.
- Offer eight tap targets above the issue form. A template changes only the issue kind and reason or defect type; minutes and quantity remain for the user to enter. Keep all form fields editable.
- Use a free-text machine field with a datalist of fictional suggestions. Trim the value when creating an issue and omit the property when blank.
- Keep schema version 1 and the existing storage key. Accept an absent machine name in saved issues; validate a present one as non-empty text. Avoid a migration that rewrites older data on load.
- Show line and machine together in the issue list and report. Put typed values into DOM `textContent` and the report's plain text preview.
- Check template mappings, machine normalization, older-data round trips, malformed storage data, and report location with Vitest. Run the full test suite and build; manually check the phone layout and template editing.
