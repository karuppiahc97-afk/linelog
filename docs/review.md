# Stage 5 review

Reviewed the full TypeScript app, its UI modules, persistence, calculations, and tests. Findings are ordered by severity.

| Severity | Finding | Fix and check |
| --- | --- | --- |
| High | A stale tab could overwrite a newer localStorage document without warning, losing issues or acknowledgements entered in another tab. | `saveData` now compares the saved document with the tab's last loaded document before writing. A conflict stops the write and tells the user to reload. Added a two-tab regression test. |
| Medium | Re-acknowledging an issue under a corrected leader name replaced the earlier name and timestamp, losing audit history. | Each acknowledgement is now appended. The latest one controls the Start shift gate; earlier entries remain visible. Updated the acknowledgement test. |
| Medium | An old handover report could omit a carried issue that was open at that shift but closed later. | Report selection now uses the closure shift to show the issue as it stood at the selected shift. Added a later-closure regression test. |
| Medium | Duplicate issue IDs, mismatched acknowledgement lines, and closure fields on open issues could pass storage validation, causing ambiguous updates or a report error. | Storage validation now rejects these documents without overwriting them. Added malformed-data tests. |
| Medium | Repeated Acknowledge and Close issue buttons had indistinguishable accessible names in a list. | Each button now includes its issue detail in its accessible name; the acknowledgement name updates with its state. |
| Medium | A defect quantity above JavaScript's safe integer limit could be rounded, producing an incorrect saved value or Pareto total. | Issue creation and storage validation reject unsafe integer quantities. Added an input validation test. |
| Low | Browser localStorage remains a single point of loss if browser data is cleared or the device fails. | Documented limitation; cross-device recovery is outside the defined scope. |

## Rendering and test review

User-entered names, issue details, notes, and report text are rendered with `textContent`. The app's `innerHTML` assignments contain static markup or values derived from the clock and fixed shift labels; no user-entered text is interpolated into HTML. No unsafe rendering finding was identified.

Automated tests cover shift boundaries, carry-forward, acknowledgements, issue input, Pareto calculations, reports, and storage failure paths. This review added regression checks for the data integrity and historical report bugs above. The button labels were checked by code review; an assistive-technology usability check remains unrecorded.

## Verification

- `npm.cmd test`: 7 files, 44 tests passed.
- `npm.cmd run build`: passed.
- `git diff --check`: passed; Git reported only line-ending conversion warnings.

## PR #1 review comments (2026-12-26)

Checked the [PR conversation](https://github.com/karuppiahc97-afk/linelog/pull/1), submitted reviews, and inline review comments through the GitHub API. The only conversation comment was the owner's [`@codex review` request](https://github.com/karuppiahc97-afk/linelog/pull/1#issuecomment-8085018293). No review findings had been published at the time of the check.

- Accepted comments and fixes: none available to assess.
- Rejected comments and reasons: none available to assess.
- Code changes and verification for this request: none; review findings are pending.

## Local Codex review: issue templates (2026-12-26)

| Severity | Finding | Fix and check |
| --- | --- | --- |
| P2 | Tapping a template cleared minutes and quantity already entered in the form, even though a template should fill only the issue type and reason or defect type. | Removed the two amount resets from the template click handler. Minutes and quantity now stay in their own fields when switching between downtime and defect. A DOM interaction test failed before the fix (`12.5` minutes became blank), then passed after it. A second test checks that edited template text is saved with only the selected type's amount. |

Verification after the fix: `npm.cmd test` passed (10 files, 52 tests), `npm.cmd run build` passed, and `git diff --check` passed.
