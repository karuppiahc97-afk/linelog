# LineLog agent instructions

## Project

LineLog is a shift handover app for factory lines. It records downtime and defects, carries open issues forward, and requires the next shift to acknowledge them.

## Code

- Use TypeScript, Vite, and Vitest.
- Keep code small, readable, and easy to review. Prefer clear names and simple functions.
- Add tests for all logic. Use Vitest for automated tests.
- Use fictional data only in examples, fixtures, tests, and demos.
- Never add secrets, credentials, tokens, or private data to the repository.

## Evidence log

After every task, append an entry to `docs/evidence.md` with these fields: date, time, stage, prompt, result, model, effort, why that model, Codex capability, and tokens. Record only values that can be verified. Write `not recorded` for any field that cannot be verified. Never estimate or invent values. Preserve earlier entries.
