# Stage 4 test record

The user reported that they manually tested the live app and everything worked. No first-time-user duration was recorded, so the under-two-minute criterion is **not tested**. The other acceptance outcomes are listed in [problem.md](problem.md).

## Automated checks

- `npm.cmd test`: 7 test files, 41 tests passed.
- `npm.cmd run build`: passed.
- New cases cover Shift C across month and leap-year boundaries, next-day carry-forward, acknowledgement after closure, Pareto ties and cumulative percentages, invalid issue values, corrupted storage recovery, and full-storage save/reset failures.

## Bugs found and fixed

| Bug | Fix | Check |
| --- | --- | --- |
| A full localStorage write surfaced the browser's raw quota error, which did not explain what happened to saved data. | `saveData` now raises `StorageWriteError` with a clear message. The app displays that message on initial load and failed saves. | Tests verify failed save and first-load behavior when `setItem` throws `QuotaExceededError`, and confirm the previous stored document remains intact. |
| Logging an issue changed the selected review shift before storage confirmed the save. A failed write could leave the screen context changed without a saved issue. | The selected shift now changes only after `saveData` succeeds. | Reviewed the save path; full-storage tests cover the storage failure that triggers it. |
| Reset wrote the sample document twice through `resetData` and the shared update helper. If the second write failed, the display could disagree with storage. | Reset now writes once, then updates the in-memory state and current-shift view. | Tests verify reset succeeds and a failed reset preserves the previous stored document. |

## Remaining manual check

Time a first-time user on a phone from logging an issue through handover and acknowledgement. Record the actual duration before judging the two-minute target.
