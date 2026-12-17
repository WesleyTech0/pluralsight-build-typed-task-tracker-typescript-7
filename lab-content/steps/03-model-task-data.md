# Step 3: Model Task Data with Core Types

In this step, you'll describe the tracker's data: the allowed status values and the shape of a task.

## Task 3.1: Build the `Status` values and type

A task's status can be only `"todo"`, `"in-progress"` or `"done"`. In many languages you'd use an enum for this, but TypeScript enums generate JavaScript code, so Node.js can't run them by deleting types. With `erasableSyntaxOnly` turned on, the compiler would report an `enum` as an error.

Instead, you'll use a plain object for the values and derive a type from it.

1. In `src/tracker.ts`, add the `Status` object:

   ```typescript
   export const Status = {
     Todo: "todo",
     InProgress: "in-progress",
     Done: "done",
   } as const;
   ```

   `as const` tells TypeScript to keep each value as its exact string, such as `"todo"`, instead of widening it to `string`. It also makes the properties readonly.

2. Below the object, add the `Status` type:

   ```typescript
   export type Status = (typeof Status)[keyof typeof Status];
   ```

   Read it from the inside out:

   - `typeof Status` is the type of the object.
   - `keyof typeof Status` is the union of its keys: `"Todo" | "InProgress" | "Done"`.
   - Indexing the object type with those keys gives the union of its values: `"todo" | "in-progress" | "done"`.

   A type that lists exact values like this is called a **literal union**. The object and the type can share the name `Status` because TypeScript keeps values and types in separate namespaces. You'll write `Status.Done` for the value and `Status` as the type.

3. Hover over `Status` in the type declaration to see the union.

<details>
<summary>Hint</summary>

If the check says the type accepts `"archived"`, the type is probably `string`. Make sure `as const` comes right after the object's closing brace.

</details>

## Task 3.2: Define the `Task` interface

An interface describes the shape of an object: which properties it has and what type each one is.

1. Below the `Status` type, add the `Task` interface:

   ```typescript
   export interface Task {
     readonly id: number;
     readonly createdAt: string;
     title: string;
     status: Status;
     dueDate?: string;
     tags?: string[];
   }
   ```

   - `readonly` means the property can be set when the object is created but not changed afterward. A task's id and creation time shouldn't change.
   - `?` marks a property as optional. A task might not have a due date or tags.
   - `status: Status` uses the literal union, so a task can't have a status outside the three values.

2. To see the compiler enforce these rules, temporarily add these lines at the bottom of the file:

   ```typescript
   const sample: Task = { id: 1, title: "Try it", status: "todo", createdAt: new Date().toISOString() };
   sample.id = 2;
   sample.status = "archived";
   ```

3. Run `npm run check`. You'll see two errors:

   ```
   error TS2540: Cannot assign to 'id' because it is a read-only property.
   error TS2322: Type '"archived"' is not assignable to type 'Status'.
   ```

4. Delete the three lines, and run `npm run check` again to confirm it passes.

<details>
<summary>Hint</summary>

Only `id` and `createdAt` should be `readonly`. The tracker changes `title` and `status` later, so they must stay writable.

</details>
