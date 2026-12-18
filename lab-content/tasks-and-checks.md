# Build a Typed Task Tracker on TypeScript 7: Tasks and Checks

Code Labs ID: 67303aff-5d86-4bf0-a4fc-1d3176a6a21b
Author: Wes Novack

Each task below is code or configuration the learner writes. Every task has one Check, written with the Node.js test runner (`node:test`) in `tests/step-NN.test.mjs`, and every assertion in a Check has its own learner-facing failure message, and every task has a Passed message. In the Code Lab, each task's check prints its own Passed or failure message (see Checks in `lab-content/environment.md`), so the platform's Passed and Failed feedback fields stay empty. Steps 1 and 7 are the introduction and conclusion and have no tasks.

Run a single Check:

```bash
node --test --test-name-pattern="Task 2.1" tests/*.test.mjs
```

Run all Checks: `npm test`. All 17 Checks pass on the `solution` branch, and each fails with a specific message on the `main` branch.

The labels on each Check below describe what its test does. In the Code Lab editor, every task's check is a **Custom Test** that runs these tests through `lab-content/check-wrapper.mjs`. The labels use Pluralsight's names: **Unit Test** (imports the learner's code and calls it), **Custom Test** (runs the TypeScript compiler on a generated snippet that uses the learner's types, including `@ts-expect-error` lines that must fail), **Command Test** (runs `tsc`, `node` or the build and inspects the result) and **Code Pattern** (scans the learner's source, with comments and strings removed).

## Step 2: Set Up and Run a TypeScript 7 Project

**2.1 Install TypeScript 7.** Run `npm install -D typescript@7` and confirm the version with `npx tsc -v`.
Check (Command Test): `typescript` is in `devDependencies`, is installed in `node_modules`, and its version starts with `7.`.
Failure messages: TypeScript not listed in `devDependencies`; listed but not installed; wrong major version (shows the installed version).
Passed message: TypeScript 7 is installed and listed in `devDependencies`. You can now check and build the project with the TypeScript 7 compiler.

**2.2 Create and configure `tsconfig.json`.** Run `npx tsc --init`, uncomment `rootDir` and `outDir`, change `types` to `["node"]`, add `erasableSyntaxOnly` and `rewriteRelativeImportExtensions`, and add `"include": ["src"]`.
Check (Command Test): reads the resolved configuration from `tsc --showConfig`, so comments and trailing commas in the file don't matter, and verifies each setting, including that `strict` and `verbatimModuleSyntax` are still on and that no file outside `src` is included.
Failure messages: one per setting, each naming the line to change; plus a message for a `tsconfig.json` that doesn't parse.
Passed message: `tsconfig.json` is configured. The compiler will check only `src`, write to `dist`, and keep strict checking on.

**2.3 Run a file with Node.js type stripping.** Add `const openTasks: number = "three";` and a `console.log` to `src/tracker.ts`, run it with `node`, then run `npm run check` and read error TS2322.
Check (Code Pattern + Command Test): the deliberate line is present, `node src/tracker.ts` exits successfully, and `tsc --noEmit` reports TS2322. If `tracker.ts` already contains Step 3 code, the Check passes, so it stays green after the learner moves on.
Failure messages: line missing; Node.js couldn't run the file; the compiler didn't report TS2322.
Passed message: Node.js ran the file even though the compiler reports TS2322. Running a file and type-checking it are separate steps.

**2.4 Fix the error and type-check the project.** Delete the two lines and confirm `npm run check` passes.
Check (Code Pattern + Command Test): the deliberate line is gone and `tsc --noEmit` exits with no errors.
Failure messages: line still present; the compiler still reports errors (shows the output).
Passed message: The error is fixed and `npm run check` finishes with no errors.

## Step 3: Model Task Data with Core Types

**3.1 Build the `Status` values and type.** Export `Status` as an `as const` object with `Todo`, `InProgress` and `Done`, and export `type Status = (typeof Status)[keyof typeof Status]`.
Check (Code Pattern + Unit Test + Custom Test): no `enum`; `Status` is exported with `as const`; its runtime value is exactly the three entries; the type accepts the three strings and rejects `"archived"`.
Failure messages: enum used; `Status` not exported; `as const` missing; wrong values; type too narrow; type too wide.
Passed message: `Status` works as both a value and a type, and it accepts only `"todo"`, `"in-progress"` and `"done"`.

**3.2 Define the `Task` interface.** Export `Task` with `readonly id` and `createdAt`, `title`, `status: Status`, and optional `dueDate` and `tags`.
Check (Code Pattern + Custom Test): the interface is exported; a minimal and a full task compile; `id` and `createdAt` are readonly while `title` and `status` are writable; missing `title`, missing `status`, an invalid status and non-string tags are rejected.
Failure messages: interface missing; wrong property types or optional markers; wrong `readonly` placement; interface too loose.
Passed message: `Task` is defined with `readonly` and optional properties, and the compiler rejects tasks that don't match it.

## Step 4: Write Typed Functions

**4.1 Add tasks without changing the input.** Export `addTask(tasks: readonly Task[], title: string): Task[]`, returning a new array with a `todo` task whose id is one more than the highest existing id.
Check (Unit Test + Custom Test): called with a frozen array (so `push` throws), returns five tasks with the new task last, `status` `"todo"`, `id` 5 and a valid ISO `createdAt`; returns id 1 for an empty list; accepts a `readonly Task[]` and rejects a non-string title.
Failure messages: not exported; mutated its input; wrong length, position, title, status, id or date; wrong signature.
Passed message: `addTask` returns a new array with the new task and leaves the input unchanged.

**4.2 Filter tasks by status.** Export `filterByStatus(tasks: readonly Task[], status: Status)` with an inferred return type.
Check (Unit Test + Custom Test + Code Pattern): returns matching tasks in order; the result is usable as `Task[]`; `"archived"` is rejected; the declaration has no return annotation.
Failure messages: not exported; wrong results; wrong parameter types; return type written instead of inferred.
Passed message: `filterByStatus` returns the matching tasks, and TypeScript infers its return type.

**4.3 Summarize tasks by status.** Export `summarize(tasks: readonly Task[]): Record<Status, number>`.
Check (Unit Test + Custom Test): counts sample tasks correctly; returns all three keys with 0 for an empty list; the result is `Record<Status, number>` and rejects `counts.archived`.
Failure messages: not exported; wrong counts; missing zero keys; wrong return type.
Passed message: `summarize` counts every status, including statuses with no tasks.

**4.4 Print the summary.** Create `src/main.ts` that imports `addTask` and `summarize` from `"./tracker.ts"` and prints one line per status.
Check (Code Pattern + Command Test): `main.ts` exists and imports `summarize` with the `.ts` extension; the project builds; `dist/main.js` runs and prints a `status: count` line for each status.
Failure messages: file missing; import missing or without `.ts`; build errors (shows them); runtime failure; missing output line.
Passed message: `main.ts` builds and prints a count for each status.

## Step 5: Handle Task Events with a Discriminated Union

**5.1 Define the `TaskEvent` union.** Export a union of `created` (with `title`), `completed` (with `id`) and `deleted` (with `id`) events.
Check (Code Pattern + Custom Test): the type is exported; the three valid events compile; a created event without a title, a completed event with a title and an unknown event type are rejected.
Failure messages: type missing; valid events rejected; union too loose.
Passed message: `TaskEvent` accepts the three valid events and rejects events that don't match one of them.

**5.2 Apply events with a `switch`.** Export `applyEvent(tasks: readonly Task[], event: TaskEvent): Task[]` using `switch (event.type)`.
Check (Unit Test + Code Pattern + Custom Test): with frozen input, a created event adds a task with the event's title; a completed event marks only the matching task `done` without changing the original; a deleted event removes the matching task; the function uses `switch (event.type)`; its signature accepts `TaskEvent` and rejects unknown events.
Failure messages: one per event type, including a message for mutating a frozen task; missing `switch`; wrong signature.
Passed message: `applyEvent` handles each event type and returns a new array without changing the original.

**5.3 Check that every event is handled.** Add a `default` branch that assigns `event` to a `never` variable and throws.
Check (Code Pattern + Unit Test): the source assigns `event` to a `never` variable; calling `applyEvent` with an unknown event type throws an `Error`.
Failure messages: `never` assignment missing; default branch doesn't throw.
Passed message: The `never` check is in place. If you add an event type later, the compiler will flag the unhandled case.

## Step 6: Verify Assistant-Written Code with the Compiler

**6.1 Move the assistant's file into `src`.** Move `review/importTasks.ts` to `src/importTasks.ts` and read the two compiler errors.
Check (Custom Test): `src/importTasks.ts` exists and `review/importTasks.ts` doesn't.
Failure messages: file not moved; file copied instead of moved.
Passed message: The assistant's file is in `src`, so the compiler now checks it.

**6.2 Fix the errors the compiler reported.** Change `dueDte` to `dueDate`, replace `"complete"` with `Status.Done`, and import `Status` as a value.
Check (Code Pattern + Command Test): `dueDte` and `"complete"` are gone and `tsc --noEmit` passes.
Failure messages: typo still present; `"complete"` still present; compiler errors remain (shows them).
Passed message: The compiler errors are fixed, and `countCompleted` now compares against a status that exists.

**6.3 Load the sample data in `main.ts`.** Replace `main.ts` with the version that calls `loadTasks("data/tasks.json")` and applies three events, then observe `archived: NaN` in the output.
Check (Code Pattern + Command Test): `main.ts` imports `loadTasks` from `"./importTasks.ts"` and loads `data/tasks.json`; the project builds and prints the summary.
Failure messages: import missing; data file not loaded; build or runtime failure.
Passed message: `main.ts` loads `data/tasks.json` and prints a summary. Look at the output: the malformed task still got through.

**6.4 Replace `any` and the assertion with `unknown` and narrowing.** Add `isStatus` and `isTask` type guards, and change `parseTasks` to parse into `unknown` and filter with `isTask`.
Check (Code Pattern + Unit Test + Command Test): no `any`, `as Task` or non-null assertion in any file in `src`; `isTask` accepts valid tasks and rejects seven kinds of invalid input; `parseTasks` keeps tasks 1, 2, 3 and 5 from `data/tasks.json` and returns `[]` for non-array JSON; `tsc --noEmit` passes; `npm start` output contains no `NaN` or `archived`.
Failure messages: one per pattern, naming the file; `isTask` missing; one per rejected input; wrong parse result; non-array not handled; compiler errors; malformed task still in the summary.
Passed message: `any` and the type assertion are gone. Type guards now reject the malformed task, and the summary is correct.
