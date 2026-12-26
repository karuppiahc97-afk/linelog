# LineLog

[Open LineLog](https://karuppiahc97-afk.github.io/linelog/), a shift handover app for factory lines that records downtime and defects, carries open issues forward, and requires the incoming leader to acknowledge them.

## The handover problem

Factory line issues can be lost or repeated when passed verbally or on paper. LineLog is for outgoing and incoming line leaders sharing a device. Its main rule is simple: an open issue stays visible across shifts until it is closed, and each incoming leader must acknowledge every open issue for their shift before starting it. The entered leader name is a record, not identity verification.

## Features

- Log downtime minutes and defect quantities with owner, priority, and optional machine name.
- Choose from eight editable issue templates. Optional machine suggestions include `Press-01`, `Weld-02`, and `CNC-03`.
- Review two fictional factory lines and shifts A, B, and C. Shift C is dated by the day it begins at 22:00.
- Carry open issues forward on their line, acknowledge each one for every new shift, and close issues with a note.
- View Pareto charts for downtime minutes by reason and defect quantity by type. Issues are counted once in the shift where they were first logged.
- Create a handover report for the selected line and shift, then copy or print it.
- Use fictional sample records and reset this browser to those records.

## How to use LineLog

1. Select a factory line and review the current shift, or choose another shift and date.
2. In **Log issue**, choose downtime or defect. Optionally select a template and machine name, then enter the reason or defect type, minutes or quantity, owner, and priority. Save the issue.
3. Close a resolved issue with a closing note. Issues left open carry forward automatically.
4. Review **Handover** and use **Copy report** or **Print report** to pass the shift information on.
5. At the next shift, select that shift and line. The incoming leader enters their name and acknowledges every open issue.
6. Select **Start shift** after all open issues have been acknowledged. The button stays unavailable until the name and acknowledgements are complete.

## Run locally on Windows

Install Node.js and npm. From PowerShell in the repository folder, install the locked dependencies, start the development server, and open the local URL Vite prints:

```powershell
npm.cmd ci
npm.cmd run dev
```

Run the automated tests and production build with:

```powershell
npm.cmd test
npm.cmd run build
```

## Project structure

- `src/` — TypeScript app, UI, shift and issue logic, storage, reports, Pareto calculations, and Vitest tests
- `src/ui/` — issue form, issue list, handover report, and insights UI
- `docs/` — [problem and scope](docs/problem.md), [delivery plan](docs/plan.md), [testing record](docs/testing.md), [review record](docs/review.md), and [evidence log](docs/evidence.md)
- `index.html` — app entry page
- `vite.config.ts` and `tsconfig.json` — Vite and TypeScript configuration
- `package.json` and `package-lock.json` — scripts and locked npm dependencies

## Limitations

LineLog stores data in browser `localStorage` on one shared device. It has no login, backend, database, or cross-device sync. Clearing browser storage or losing the device can lose records. Leader names are not verified. Included sample records and machine suggestions are fictional; use the app's reset action to restore the fictional sample data.

## How Codex was used

The evidence log records Codex use for repository setup and documentation, planning, implementation, tests and builds, Git operations, deployment checks, and review work. The review record documents code review findings, fixes, regression tests, and rendering checks. These descriptions summarize only work recorded in [the evidence log](docs/evidence.md) and [the review record](docs/review.md).
