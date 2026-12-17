# Build a Typed Task Tracker on TypeScript 7

Code Lab application for the Pluralsight Guided Code Lab **Build a Typed Task Tracker on TypeScript 7** (Code Labs ID 67303aff-5d86-4bf0-a4fc-1d3176a6a21b), by Wes Novack.

Learners build a command-line task tracker on TypeScript 7 from an empty file. They model data with interfaces and literal unions, narrow a discriminated union, and finally use the compiler to review and fix code written by an AI coding assistant.

## Branches

| Branch | Contents |
| --- | --- |
| `main` | Starting state. No TypeScript installed, no `tsconfig.json`, an empty `src/tracker.ts`, and the assistant-written file in `review/`. |
| `solution` | Ending state after every task. All 17 Checks pass. |

## Requirements

- Node.js 26 LTS (Node.js 22.18 or later works)
- npm

## Try it

```bash
git checkout main
npm ci
npm test            # every Check fails with a learner-facing message
```

```bash
git checkout solution
npm ci
npm start           # prints the task summary
npm test            # all 17 Checks pass
```

Expected output of `npm start` on the `solution` branch:

```
Task summary
  todo: 2
  in-progress: 0
  done: 2
```

## Project layout

| Path | Purpose |
| --- | --- |
| `src/tracker.ts` | The tracker's types and functions (learner-written). |
| `src/main.ts` | Entry point that prints the summary (learner-written). |
| `src/importTasks.ts` | Assistant-written loader, fixed by the learner in Step 6 (`review/importTasks.ts` on `main`). |
| `data/tasks.json` | Sample tasks, including one malformed entry. |
| `tests/` | The Checks, one file per step, written with `node:test`. |
| `lab-content/steps/` | Learner-facing instructions in Markdown, one file per step. |
| `lab-content/descriptions.md` | Short and long descriptions, and one-sentence module descriptions. |
| `lab-content/tasks-and-checks.md` | Numbered tasks with their Checks and failure messages. |
| `lab-content/environment.md` | Code Lab Environment configuration. |
