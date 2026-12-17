# Code Lab Environment Configuration

Settings for the Pluralsight Code Lab Environment for **Build a Typed Task Tracker on TypeScript 7** (Code Labs ID 67303aff-5d86-4bf0-a4fc-1d3176a6a21b).

## Image and runtime

| Item | Value |
| --- | --- |
| Base image | Node.js 26 LTS (Linux). Node.js 22.18 or later also works. |
| Package manager | npm (bundled with Node.js) |
| Editor | Code editor with the TypeScript language service, so learners can hover to see inferred types |
| Terminal | Required. Opens in the project root. |
| Network | npm registry access is required, because learners install TypeScript in Task 2.1. |

## Setup commands

Run once when the image is built, from the project root of the `main` branch:

```bash
npm ci
```

This installs `@types/node` only. TypeScript is intentionally not installed: the learner installs it in Task 2.1.

## Files

- Open by default: `src/tracker.ts`.
- Visible to learners: `package.json`, `src/`, `review/`, `data/`.
- Hide from learners if the platform allows: `tests/`, `lab-content/`, `README.md`.

## Checks

Each task's Check runs one test by name. Replace `N.N` with the task number (2.1 through 6.4):

```bash
node --test --test-concurrency=1 --test-name-pattern="Task N.N" tests/*.test.mjs
```

A Check passes when the command exits with status 0. On failure, the assertion message in the output is the learner-facing failure message.

The Checks write temporary files to `.checks/` (removed after each run) and build to `dist/`. Both are ignored by git.

## Steps and tasks

| Step | Instructions | Tasks |
| --- | --- | --- |
| 1 | `lab-content/steps/01-introduction.md` | none |
| 2 | `lab-content/steps/02-set-up-typescript-7.md` | 2.1–2.4 |
| 3 | `lab-content/steps/03-model-task-data.md` | 3.1–3.2 |
| 4 | `lab-content/steps/04-write-typed-functions.md` | 4.1–4.4 |
| 5 | `lab-content/steps/05-task-events.md` | 5.1–5.3 |
| 6 | `lab-content/steps/06-verify-assistant-code.md` | 6.1–6.4 |
| 7 | `lab-content/steps/07-conclusion.md` | none |
