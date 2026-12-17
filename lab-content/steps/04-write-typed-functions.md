# Step 4: Write Typed Functions

In this step, you'll write the functions that work with tasks, and decide where to write types and where to let TypeScript infer them.

A useful rule: annotate the inputs and outputs of functions that other files use, and let TypeScript infer the rest. Parameters always need types, because TypeScript can't guess what callers will pass. Local variables and callback parameters usually don't, because TypeScript can work them out.

## Task 4.1: Add tasks without changing the input

1. In `src/tracker.ts`, below the `Task` interface, add `addTask`:

   ```typescript
   export function addTask(tasks: readonly Task[], title: string): Task[] {
     const nextId = tasks.reduce((max, task) => Math.max(max, task.id), 0) + 1;
     const task: Task = {
       id: nextId,
       title,
       status: Status.Todo,
       createdAt: new Date().toISOString(),
     };
     return [...tasks, task];
   }
   ```

   - `readonly Task[]` means `addTask` promises not to change the array it receives. If you tried `tasks.push(task)`, the compiler would report an error. Instead, the function returns a new array.
   - The return type `Task[]` documents what callers get back.
   - `nextId` has no annotation. TypeScript infers `number` from `reduce`. Hover over it to check.
   - The callback parameters `max` and `task` have no annotations either. TypeScript infers them from the array type.

<details>
<summary>Hint</summary>

The new id is one more than the highest existing id, or `1` when the list is empty. The `0` passed to `reduce` handles the empty case.

</details>

## Task 4.2: Filter tasks by status

1. Add `filterByStatus` below `addTask`:

   ```typescript
   export function filterByStatus(tasks: readonly Task[], status: Status) {
     return tasks.filter((task) => task.status === status);
   }
   ```

2. Hover over `filterByStatus`. TypeScript has inferred the return type `Task[]` from `filter`, so there's no need to write it.

   Because `status` has the type `Status`, a call such as `filterByStatus(tasks, "archived")` is a compile error.

<details>
<summary>Hint</summary>

Leave the return type off this function. The check confirms that the line ends with `) {`, so that TypeScript infers the return type.

</details>

## Task 4.3: Summarize tasks by status

1. Add `summarize` below `filterByStatus`:

   ```typescript
   export function summarize(tasks: readonly Task[]): Record<Status, number> {
     const counts: Record<Status, number> = { todo: 0, "in-progress": 0, done: 0 };
     for (const task of tasks) {
       counts[task.status] += 1;
     }
     return counts;
   }
   ```

   `Record<Status, number>` is an object type with one `number` property for each `Status` value. If you left out one of the three keys when creating `counts`, the compiler would report it.

   Here, annotating the return type is worthwhile. Without it, TypeScript would infer the type from the object literal, and a later change to that literal could change the function's return type without anyone noticing.

<details>
<summary>Hint</summary>

`"in-progress"` needs quotes as an object key because it contains a hyphen.

</details>

## Task 4.4: Print the summary

The tracker's functions live in `tracker.ts`. You'll run them from a separate entry point, `main.ts`.

1. Create a new file, `src/main.ts`, with this code:

   ```typescript
   import { addTask, summarize } from "./tracker.ts";

   let tasks = addTask([], "Draft the release notes");
   tasks = addTask(tasks, "Review the pull request");
   tasks = addTask(tasks, "Update the onboarding guide");

   const summary = summarize(tasks);
   console.log("Task summary");
   for (const [status, count] of Object.entries(summary)) {
     console.log(`  ${status}: ${count}`);
   }
   ```

   The import uses the `.ts` extension. Node.js can run it directly, and `rewriteRelativeImportExtensions` changes it to `.js` when the compiler builds `dist`.

2. Build and run the project:

   ```bash
   npm start
   ```

   You should see:

   ```
   Task summary
     todo: 3
     in-progress: 0
     done: 0
   ```

3. Look in the `dist` folder. The compiler wrote `main.js` and `tracker.js` there, with the types removed.

<details>
<summary>Hint</summary>

If `npm start` reports a compiler error, run `npm run check` to see it on its own, then fix the file and line it names.

</details>
