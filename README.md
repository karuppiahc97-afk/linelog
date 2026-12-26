# linelog
Shift handover app for factory lines: log downtime and defects, carry open issues forward, and require the next shift to acknowledge them. Built with Codex.

The header uses the fictional company `XYZ Manufacturing`. Tap an issue template to prefill its type and reason, then edit the text and enter minutes or quantity. A machine name is optional: choose a fictional suggestion or type your own. The issue list and handover report show it with the line. Existing saved issues without machine names still load.

## Run locally

Use Node.js 24.15 or newer. In PowerShell:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the URL printed by Vite. Run `npm.cmd test` and `npm.cmd run build` before pushing.

## Publish

The GitHub Actions workflow builds and deploys `dist` on pushes to `main`. In the repository's **Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**. The expected site address is `https://karuppiahc97-afk.github.io/linelog/`.

LineLog stores records only in the current browser. Use one shared device and browser for handover; clearing browser storage removes the records. The included records are fictional.
