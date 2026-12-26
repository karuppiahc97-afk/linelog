# LineLog: problem and scope

## Problem

At shift change, factory line issues are passed on verbally or on paper. Open issues can be forgotten or repeated because the next leader has no reliable review and acknowledgement step. LineLog is a mobile-friendly web app that keeps unresolved issues visible across shifts and records each incoming leader's acknowledgement.

## Users

- **Outgoing line leader:** logs downtime and defects, updates ownership and status, and produces a handover report.
- **Incoming line leader:** reviews open issues, enters their name, acknowledges each open issue, and starts the shift.

Both leaders use the same shared phone, tablet, or PC and the same browser on the line. The entered name is a record, not proof of identity.

## User flow

1. The outgoing leader selects the line and current shift, then logs each downtime or defect as one issue. They can tap a template to prefill the type and reason, edit the text, and enter minutes or quantity. They may enter a machine name, then give the issue an owner and priority. An issue fixed immediately may be closed with a closing note.
2. The outgoing leader reviews open issues and creates a handover report with one action to copy or print it.
3. At the next shift, the incoming leader sees every issue still open for that line, including issues from earlier shifts. They enter their name and acknowledge each open issue. Each acknowledgement records the name, timestamp, and shift.
4. **Start shift** becomes available only when a name is entered and every open issue has been acknowledged for this new shift. If no issues are open, a name is sufficient.
5. An open issue carries into each following shift and needs a fresh acknowledgement each time until it is closed with a note. Its original logging shift remains unchanged.

## Features

- One issue record type, with line, first-logged shift and date, owner, priority, status (`open` or `closed`), and closing note. Downtime issues also have reason and minutes; defect issues have type and quantity.
- Eight optional issue templates prefill type and reason or defect type. The user can edit the text and must enter minutes or quantity.
- Optional free-typed machine name with fictional suggestions (`Press-01`, `Weld-02`, `CNC-03`), shown alongside the line in issue lists and handover reports. Older saved issues without a machine name remain valid.
- A header shows the fictional company name, `XYZ Manufacturing`.
- Shifts: A 06:00–14:00, B 14:00–22:00, C 22:00–06:00. Shift C uses the date on which it begins at 22:00, including entries after midnight.
- Open-issue carry-forward and acknowledgement history for each line and shift.
- Pareto charts for downtime minutes by reason and defect quantity by type. Each issue contributes once, under its first-logged shift, even if it carries forward.
- One-action handover report that can be copied or printed.
- Fictional sample data and a reset button.
- Phone-friendly layout and browser localStorage persistence.

## Out of scope

Login, authentication, backend, database, cross-device syncing, machine or PLC connections, and notifications. The machine name is a typed label, not a connection to equipment.

## Assumptions

- Shift state is tracked separately for each line and shift date. An issue carries forward only on its line.
- The device's local date and time determine shift boundaries and acknowledgement timestamps.
- Acknowledgement applies to issues open when the incoming leader starts that shift. Issues logged later in the shift require acknowledgement at the next shift if still open.
- Closing an issue requires a non-empty closing note. Closed issues no longer require acknowledgement.
- The handover report covers the selected line and shift, including issues logged during that shift and open issues carried into the next one.
- Reset clears LineLog data in the current browser and restores fictional sample data.

## Risks and limitations

- localStorage data can be lost if the browser storage is cleared, the device is replaced, or private browsing is used. There is no cross-device recovery or sync.
- A typed leader name cannot verify identity.
- An incorrect device clock can assign an issue or acknowledgement to the wrong shift, especially around midnight.
- The two-day delivery window favors a small, focused workflow; usability on the shared device needs direct checking.

## Testable acceptance criteria

1. On a phone-sized screen, a new user can log an issue, produce a handover, and complete the next shift's acknowledgements in under two minutes during a timed usability test.
2. A downtime issue saves line, first-logged shift/date, reason, positive minutes, owner, priority, and status. A defect issue saves line, first-logged shift/date, type, positive quantity, owner, priority, and status. The data remains after a page reload in the same browser.
3. A user can close an issue immediately or later only with a non-empty closing note. A closed issue does not appear in later open-issue acknowledgement lists.
4. An open issue logged in Shift A appears in Shift B, Shift C, and following shifts until closed. Each new shift requires a separate acknowledgement of that issue.
5. **Start shift** is disabled when the leader name is blank or any open issue for that line lacks acknowledgement for that shift. With no open issues, entering a name enables it. Each acknowledgement retains the entered name and timestamp after reload.
6. An entry at 06:00 belongs to A, at 14:00 to B, and at 22:00 to C. An entry at 02:00 on 2 January belongs to Shift C dated 1 January.
7. Carrying an issue forward does not create another issue or change its first-logged shift. Pareto totals count its downtime minutes or defect quantity once, including after multiple carry-forwards or acknowledgements.
8. The handover report for a selected line and shift is generated with one action and can be copied or printed. It shows the line, shift, relevant issue details, and unresolved issues for the next leader.
9. Fictional sample data can be loaded. Reset clears the current browser's LineLog data and restores that sample data.
10. The app runs as a static site on GitHub Pages without a backend and remains usable on a phone-sized viewport.
11. Tapping any issue template fills the correct type and reason or defect type without filling minutes or quantity. The fields remain editable before saving.
12. The header displays `XYZ Manufacturing`. A user can select a suggested machine name or type another one; it appears with the line in the issue list and handover report.
13. An existing saved document without machine names loads without losing issues, acknowledgements, or shift starts.

## Stage 4 acceptance check

Status reflects the automated tests, the live deployment check, and the user's report that manual testing worked. The timed first-time-user test has no recorded duration.

| Criterion | Status | Evidence |
| --- | --- | --- |
| 1. Under two minutes | Not tested | No first-time-user time was recorded. |
| 2. Save both issue types and reload | Passed | Issue validation and storage round-trip tests; user-reported manual check. |
| 3. Closing note and closed-issue behavior | Passed | Immediate and later closure tests, including blank-note rejection and exclusion from open lists. |
| 4. Carry-forward and fresh acknowledgements | Passed | A/B/C and next-day carry-forward tests; per-shift acknowledgement tests. |
| 5. Start shift gate and retained acknowledgements | Passed | Missing-name, missing-acknowledgement, zero-open, and reload tests. |
| 6. Shift boundaries and overnight C date | Passed | Boundary, year-change, month-change, and leap-year tests. |
| 7. No double counting in Pareto | Passed | Origin-shift filtering, grouping, cumulative percentage, carry-forward, and acknowledgement tests. |
| 8. Copyable and printable report | Passed | Report selection/content tests and user-reported manual check of site behavior. |
| 9. Fictional sample data and reset | Passed | Seed, reset, corrupted-data recovery, and full-storage failure tests; user-reported manual check. |
| 10. Static GitHub Pages and phone use | Passed | Live Pages site and successful deployment workflow verified; user reported manual testing worked. |

See [testing.md](testing.md) for the bug and fix record. No criterion was marked failed after the fixes and checks above.

Criteria 11–13 were added after the Stage 4 acceptance check and are verified separately in the feature branch.
