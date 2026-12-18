# Code Lab Environment Configuration

Settings for the Pluralsight Code Lab Environment for **Build a Typed Task Tracker on TypeScript 7** (Code Labs ID 67303aff-5d86-4bf0-a4fc-1d3176a6a21b).

## Image and runtime

| Item | Value |
| --- | --- |
| Base image | Ubuntu 22.04 with Node.js 22 (must be **22.18 or later**: Task 2.3 runs `node src/tracker.ts`, and type stripping is on by default only from 22.18). npm 10, bundled with Node.js 22, is what reads `.npm-cache`. |
| Package manager | npm (bundled with Node.js) |
| Editor | Code editor with the TypeScript language service, so learners can hover to see inferred types |
| Terminal | Required. Opens in the project root. |
| Network | None. Learners have no network access, so nothing is downloaded at run time. The project's `.npmrc` points npm at the committed cache in `.npm-cache` and turns on `offline=true`, so Task 2.1's `npm install -D typescript@7` installs from that cache. |

## Setup commands

Run once when the image is built, from the project root of the `main` branch:

```bash
npm ci
```

This installs `@types/node` only, from `.npm-cache` (no network needed). TypeScript is intentionally not installed: the learner installs it in Task 2.1.

## Offline npm cache

`.npm-cache/` (about 31 MB, under the editor's 50 MB File Backup limit) holds everything the lab installs:

- `@types/node` and `undici-types`, locked by `package-lock.json`.
- `typescript@7.1.2` plus its native compiler binary for **linux-x64**. TypeScript 7 ships the compiler as a platform-specific package, so the image's CPU architecture must be x64. The lab image (Node.js v22, Ubuntu 22.04) is x86_64. A cache with linux-arm64 as well is about 51 MB, over the File Backup limit.

To refresh the cache (for example, when TypeScript 7 has a new patch release), run this on a machine with network access, from a copy of the project's `main` branch with `.npm-cache` deleted. The `.npmrc` file must be absent or have `offline=true` removed while you do this:

```bash
export npm_config_cache="$PWD/.npm-cache"
npm ci
rm -rf node_modules
npm install -D typescript@7.1.2 --os=linux --cpu=x64 --ignore-scripts
git checkout package.json package-lock.json
rm -rf node_modules .npm-cache/_logs
```

Then commit `.npm-cache/`. The `git checkout` puts back the starting `package.json` and lockfile, so learners still install TypeScript themselves. `@types/node` must stay pinned in `package-lock.json`, because `npm ci` reads it from the cache.

Before publishing, test offline: run a Linux container with `--network none` and run `npm ci`, `npm install -D typescript@7` and `npx tsc -v`.

## Files

- Open by default: `src/tracker.ts`.
- Visible to learners: `package.json`, `src/`, `review/`, `data/`.
- Hide from learners if the platform allows: `tests/`, `lab-content/`, `README.md`, `.npm-cache/`.

## Checks

Each task has one check in the Code Lab editor, set up the same way for all 17 tasks:

| Setting | Value |
| --- | --- |
| Check type | Custom Test |
| Description | `Run the Task N.N test in tests/step-0X.test.mjs` |
| Command | `node {{test}}` |
| Test Contents | `lab-content/check-wrapper.mjs` with `__TASK__` replaced by the task number (for example `2.1`) and `__PASSED__` replaced by the task's Passed message from `lab-content/tasks-and-checks.md`, as a JSON string |
| Filename | `nt-test-task-N-N.mjs` (for example `nt-test-task-2-1.mjs`) |
| Failed Pattern | `NT_CHECK_NEVER_PRINTED` (never matches, so the exit code decides) |
| Timeout | 60 |
| Dynamic Output | On |
| Build First | Off |
| Require Success | On |

The wrapper runs the tests in `tests/*.test.mjs` whose names start with `Task N.N:`, using the Node.js test runner. If a test fails, it prints the first assertion message, which is the learner-facing failure message, and exits with status 1. If all pass, it prints the Passed message and exits with status 0. If no test ran, it prints "The check for this task didn't run. Save your files and try again." and exits with status 1. Dynamic Output shows the printed line as the task's feedback, so the platform's own Passed and Failed feedback fields are left empty.

To run one check locally, outside the editor:

```bash
node --test --test-concurrency=1 --test-name-pattern="Task N.N" tests/*.test.mjs
```

The Checks write temporary files to `.checks/` (removed after each run) and build to `dist/`. Both are ignored by git.

Editing a task in the editor takes it out of the learner view until it is attached again in its step's Task block, so attach tasks after their last edit.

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
