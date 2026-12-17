# Step 6: Verify Assistant-Written Code with the Compiler

A teammate asked an AI coding assistant to write functions that load tasks from a JSON file. The result is in `review/importTasks.ts`. Code from an assistant can look right and still be wrong, so before it's merged, you'll check it the same way you'd check a pull request from a colleague: run the compiler, read what it reports, and then look for what it can't report.

## Task 6.1: Move the assistant's file into `src`

1. Open `review/importTasks.ts` and read through it. It has four functions: `parseTasks`, `loadTasks`, `withDueDate` and `countCompleted`.
2. Move the file into `src`, so the compiler checks it:

   ```bash
   mv review/importTasks.ts src/importTasks.ts
   ```

3. Run the compiler:

   ```bash
   npm run check
   ```

   It reports two errors:

   ```
   src/importTasks.ts(19,38): error TS2551: Property 'dueDte' does not exist on type 'Task'. Did you mean 'dueDate'?
   src/importTasks.ts(23,33): error TS2367: This comparison appears to be unintentional because the types 'Status' and '"complete"' have no overlap.
   ```

   - The first is a typo. `Task` has no `dueDte` property, and the compiler suggests the right name.
   - The second compares a status with `"complete"`. Your `Status` type allows `"done"`, not `"complete"`, so this comparison could never be true. Without the literal union, this would have been a silent bug: `countCompleted` would always return `0`.

<details>
<summary>Hint</summary>

If `npm run check` reports no errors, the file probably isn't in `src` yet. The `include` setting in `tsconfig.json` limits checking to `src`.

</details>

## Task 6.2: Fix the errors the compiler reported

1. In `withDueDate`, change `task.dueDte` to `task.dueDate`.
2. In `countCompleted`, replace `"complete"` with `Status.Done`.
3. `Status.Done` is a value, so update the import at the top of the file to bring in `Status` as a value and `Task` as a type:

   ```typescript
   import { Status, type Task } from "./tracker.ts";
   ```

   The `type` keyword marks `Task` as a type-only import. With `verbatimModuleSyntax` turned on, the compiler requires it, so Node.js knows which imports to delete when it strips types.

4. Run `npm run check`. It passes.

<details>
<summary>Hint</summary>

If the compiler reports that `Status` only refers to a type, the import still reads `import type { Task }`. Move `type` so it applies to `Task` only.

</details>

## Task 6.3: Load the sample data in `main.ts`

The compiler is satisfied, but that doesn't mean the code is right. Try it with real data.

1. Replace the contents of `src/main.ts` with this code, which loads `data/tasks.json` and applies a few events:

   ```typescript
   import { applyEvent, summarize } from "./tracker.ts";
   import { loadTasks } from "./importTasks.ts";

   let tasks = loadTasks("data/tasks.json");
   tasks = applyEvent(tasks, { type: "created", title: "Write the TypeScript 7 upgrade notes" });
   tasks = applyEvent(tasks, { type: "completed", id: 2 });
   tasks = applyEvent(tasks, { type: "deleted", id: 5 });

   const summary = summarize(tasks);
   console.log("Task summary");
   for (const [status, count] of Object.entries(summary)) {
     console.log(`  ${status}: ${count}`);
   }
   ```

2. Run the project:

   ```bash
   npm start
   ```

   The output includes a line that shouldn't be there:

   ```
   Task summary
     todo: 2
     in-progress: 0
     done: 2
     archived: NaN
   ```

3. Open `data/tasks.json`. The task with id `4` has a number for its title and a status of `"archived"`. It doesn't match the `Task` type, but it went straight through the program.

4. Look at `parseTasks` in `src/importTasks.ts` again:

   ```typescript
   const data: any = JSON.parse(json);
   const tasks = data as Task[];
   ```

   These two lines are why the compiler didn't help:

   - **`any`** turns off type checking for a value. The compiler accepts anything you do with it.
   - **`as Task[]`** is a type assertion. It tells the compiler "trust me, this is a `Task[]`" without checking. The compiler can't verify it, because the data only exists at run time.

   Together, they promise the compiler that any JSON is a valid list of tasks. The compiler passed because it trusted that promise.

<details>
<summary>Hint</summary>

Make sure `main.ts` imports `loadTasks` from `"./importTasks.ts"` and calls `loadTasks("data/tasks.json")`. The path is relative to the project folder, where `npm start` runs.

</details>

## Task 6.4: Replace `any` and the assertion with `unknown` and narrowing

The safe way to handle data from outside the program is to give it the type `unknown` and check it before using it. `unknown` is like `any` in that it can hold any value, but the compiler won't let you use it until you've narrowed it to something specific.

1. In `src/importTasks.ts`, add an `isStatus` function below the import:

   ```typescript
   const statuses: readonly unknown[] = Object.values(Status);

   export function isStatus(value: unknown): value is Status {
     return statuses.includes(value);
   }
   ```

   The return type `value is Status` makes this a **type guard**. When it returns `true`, TypeScript narrows `value` to `Status` in the calling code.

2. Below `isStatus`, add an `isTask` type guard that checks each property:

   ```typescript
   export function isTask(value: unknown): value is Task {
     return (
       typeof value === "object" &&
       value !== null &&
       "id" in value &&
       typeof value.id === "number" &&
       "title" in value &&
       typeof value.title === "string" &&
       "status" in value &&
       isStatus(value.status) &&
       "createdAt" in value &&
       typeof value.createdAt === "string" &&
       (!("dueDate" in value) || typeof value.dueDate === "string") &&
       (!("tags" in value) ||
         (Array.isArray(value.tags) &&
           value.tags.every((tag: unknown) => typeof tag === "string")))
     );
   }
   ```

   Each check narrows `value` a little further. After `typeof value === "object" && value !== null`, TypeScript knows it's an object. After `"id" in value`, it knows the object has an `id` property, so `value.id` is allowed. No `any` or assertion is needed.

3. Replace `parseTasks` with this version:

   ```typescript
   export function parseTasks(json: string): Task[] {
     const data: unknown = JSON.parse(json);
     if (!Array.isArray(data)) {
       return [];
     }
     return data.filter(isTask).map((task) => ({ ...task, tags: task.tags ?? [] }));
   }
   ```

   Passing the type guard to `filter` keeps only the entries that pass it, and TypeScript knows the result is a `Task[]`.

4. Run the check and the program:

   ```bash
   npm run check
   npm start
   ```

   The output no longer includes the malformed task:

   ```
   Task summary
     todo: 2
     in-progress: 0
     done: 2
   ```

The project now type-checks under strict settings, prints the expected summary, and has no `any` or assertions in `src`.

<details>
<summary>Hint</summary>

The check scans every file in `src` for `any`, `as Task`, and non-null assertions (`!` after a value). If it names a file, search that file for the pattern. Words inside comments are ignored.

</details>
