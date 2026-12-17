# Step 5: Handle Task Events with a Discriminated Union

The tracker changes as things happen: a task is created, completed or deleted. Each kind of event carries different data. A created event needs a title, while a completed or deleted event needs the id of an existing task. In this step, you'll model that with a **discriminated union**.

## Task 5.1: Define the `TaskEvent` union

1. In `src/tracker.ts`, below `summarize`, add the `TaskEvent` type:

   ```typescript
   export type TaskEvent =
     | { type: "created"; title: string }
     | { type: "completed"; id: number }
     | { type: "deleted"; id: number };
   ```

   Each member of the union has a `type` property with a different literal value. That shared property is the **discriminant**: once your code checks `type`, TypeScript knows which member it has, and which other properties exist.

   The union also rules out events that don't make sense. `{ type: "completed", title: "Plan" }` is a compile error, because a completed event has an `id`, not a `title`.

<details>
<summary>Hint</summary>

Each `type` value must be a string literal in quotes, such as `type: "created"`. If you write `type: string`, the union can't tell its members apart.

</details>

## Task 5.2: Apply events with a `switch`

1. Below `TaskEvent`, add `applyEvent`:

   ```typescript
   export function applyEvent(tasks: readonly Task[], event: TaskEvent): Task[] {
     switch (event.type) {
       case "created":
         return addTask(tasks, event.title);
       case "completed":
         return tasks.map((task) =>
           task.id === event.id ? { ...task, status: Status.Done } : task,
         );
       case "deleted":
         return tasks.filter((task) => task.id !== event.id);
     }
   }
   ```

2. Hover over `event` inside each `case`. In the `"created"` case, its type is `{ type: "created"; title: string }`, so `event.title` is allowed. In the `"completed"` case, it's the completed event, so `event.id` is allowed and `event.title` would be an error. This is **narrowing**: TypeScript uses the `switch` to work out the exact type in each branch.

   The `"completed"` case creates a copy of the task with `{ ...task, status: Status.Done }` instead of changing the original, just like `addTask` does.

<details>
<summary>Hint</summary>

If the compiler reports that the function lacks an ending return statement, check that each `case` returns a value.

</details>

## Task 5.3: Check that every event is handled

If someone adds a fourth kind of event later, `applyEvent` should stop compiling until it handles that event too. You can make the compiler enforce this with the `never` type.

1. Add a `default` branch at the end of the `switch`, after the `"deleted"` case:

   ```typescript
       default: {
         const unhandled: never = event;
         throw new Error(`Unhandled event: ${JSON.stringify(unhandled)}`);
       }
   ```

   `never` is the type with no values. By the time the code reaches `default`, every member of the union has been handled, so TypeScript has narrowed `event` to `never`, and the assignment compiles. If the union gains a member that has no `case`, `event` is that member instead, and the assignment fails.

   The `throw` protects the program at run time too, in case data from outside the program has a `type` that the union doesn't allow.

2. To see the check work, temporarily add a fourth member to `TaskEvent`:

   ```typescript
     | { type: "reopened"; id: number };
   ```

3. Run `npm run check`. The compiler points at the `default` branch:

   ```
   error TS2322: Type '{ type: "reopened"; id: number; }' is not assignable to type 'never'.
   ```

4. Remove the `"reopened"` member, and run `npm run check` again to confirm it passes.

<details>
<summary>Hint</summary>

The check looks for a variable of type `never` assigned from `event`, such as `const unhandled: never = event;`. The braces around the `default` branch keep that variable scoped to the branch.

</details>
