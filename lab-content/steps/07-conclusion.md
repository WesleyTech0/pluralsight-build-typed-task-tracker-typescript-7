# Step 7: Conclusion and Next Steps

You've built a typed task tracker on TypeScript 7 and used the compiler to review code you didn't write.

## What you did

- Installed TypeScript 7 and created a `tsconfig.json` with strict checking.
- Saw that Node.js can run a `.ts` file without checking it, and that `npm run check` (which runs `tsc --noEmit`) is the step that catches type errors.
- Modeled tasks with an interface, `readonly` and optional properties, and a `Status` literal union built from an `as const` object.
- Wrote typed functions and let TypeScript infer types where that was enough.
- Modeled events with a discriminated union and used `never` to make the compiler check that every case is handled.
- Ran the compiler on assistant-written code, fixed what it reported, and replaced `any` and a type assertion with `unknown` and type guards.

## A workflow you can reuse

The same loop works for your own code and for code from an assistant:

1. Describe your data with types, and let inference handle the rest.
2. Run `npm run check` before you run the code.
3. Treat `any`, type assertions (`as`) and non-null assertions (`!`) as places where the compiler has stopped checking. Look at each one, and replace it with `unknown` and narrowing where the data comes from outside the program.

## Extend the tracker

If you'd like more practice, try these changes in the same project:

- Add a `priority` property with its own literal union, such as `"low" | "medium" | "high"`, and count tasks by priority.
- Add a `"reopened"` event that sets a task back to `"todo"`, and let the compiler show you where it needs handling.
- Write a function that sorts tasks by `dueDate`, putting tasks without one at the end.

## Related learning

Continue the TypeScript 7 path with:

- **TypeScript 7 Essentials for JavaScript Developers**, which covers the type system in more depth.
- **Migrate a JavaScript Module to TypeScript 7 in Stages**, a Code Lab that applies these skills to an existing JavaScript codebase.
