name: release-check
description: Run LineLog's pre-release checks for dependencies, tests, build, secrets, documentation, and the live Pages site.

# LineLog release check

Run this skill from the repository root before a release.

1. Confirm `git status --short --branch` shows a clean working tree and the intended branch. Fetch and fast-forward the intended branch when network and Git permissions allow; report any inability to verify it.
2. Run `npm.cmd ci`, `npm.cmd test`, and `npm.cmd run build`. Stop and report the failing command if one fails.
3. Search tracked project files for likely credentials without printing matching content. On Windows PowerShell, use:

   ```powershell
   $matches = rg -l -i --hidden -g '!node_modules/**' -g '!dist/**' -g '!.git/**' '(gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----|api[_-]?key\s*[:=]\s*["''][^"'']{12,})' .
   if ($LASTEXITCODE -eq 1) { 'Secret scan passed: no matching files.' } elseif ($LASTEXITCODE -eq 0) { 'Secret scan needs review in these files:'; $matches } else { throw 'Secret scan could not complete.' }
   ```

   Treat a match as a review signal, not proof of a secret. Do not print secret values. Ignore only confirmed fictional examples or documented false positives.
4. Check README links to local files exist, and confirm documented install, test, and build commands match `package.json`.
5. Request the README live URL and confirm a successful HTTP response. Inspect the served HTML and app assets for the issue template UI and optional machine name. If the network or deployment is unavailable, report those checks as not verified.
6. Record each command and check result in `docs/evidence.md`. Do not claim a check passed unless its output confirms it.
