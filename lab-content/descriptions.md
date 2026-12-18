# Build a Typed Task Tracker on TypeScript 7: Descriptions

Code Labs ID: 67303aff-5d86-4bf0-a4fc-1d3176a6a21b
Author: Wes Novack
Type: Guided · Level: Beginner · Duration: 45 minutes

## Short description

TypeScript 7 brings a native compiler that is often about ten times faster, but you still need to describe your data with types and understand what the compiler reports. In this Code Lab, you'll set up a TypeScript 7 project and build a typed command-line task tracker from an empty file. You'll finish by using the compiler to review and fix code written by an AI coding assistant.

## Long description

TypeScript 7 replaces the compiler with a native version that is often about ten times faster, but the habits that make TypeScript worth using haven't changed: describe your data with types, let the compiler find mistakes before your users do, and check code before you trust it, including code written by an AI assistant. In this beginner Code Lab, you'll build a small command-line task tracker starting from an empty file. You'll install TypeScript 7, configure a strict `tsconfig.json`, and see the difference between running a `.ts` file with Node.js type stripping and type-checking it with `tsc`. Next, you'll model tasks with an interface, `readonly` and optional properties, and a status type built from an `as const` object, then write typed functions to add, filter and summarize tasks. You'll handle task events with a discriminated union and let the compiler confirm that every case is covered. Finally, you'll review a file written by an AI coding assistant, fix the errors the compiler reports, and replace `any` and an unchecked type assertion with `unknown` and type guards. By the end, you'll have a working, fully typed TypeScript 7 project and a repeatable way to check both your own code and assistant-written code with the compiler.

## Learning objectives

As entered on the Publish tab:

1. **Set up and run a TypeScript 7 project.** Install TypeScript 7 and confirm the version, create a tsconfig.json with strict checking and type-check with tsc, and see that Node.js type stripping runs a file without checking its types.
2. **Model and process task data with core types.** Define a Task interface with readonly and optional properties and a Status literal union built from an as const object, write typed functions that add, filter and summarize tasks, and narrow a discriminated union of task events with a switch.
3. **Verify assistant-written code with the compiler.** Run tsc on assistant-written code and read the errors it reports, identify the unsound parts (any and an unchecked type assertion), and replace them with unknown and narrowing so that tsc passes.

## Module descriptions

| Module | One-sentence description |
| --- | --- |
| 1. Introduction | Meet the scenario and starter files, and learn why running TypeScript and type-checking it are separate steps. |
| 2. Set Up and Run a TypeScript 7 Project | Install TypeScript 7, configure a strict `tsconfig.json`, and see that Node.js type stripping runs code without checking its types. |
| 3. Model Task Data with Core Types | Describe tasks with an interface that has `readonly` and optional properties, and build a `Status` literal union from an `as const` object. |
| 4. Write Typed Functions | Write functions that add, filter and summarize tasks, annotating function boundaries and letting TypeScript infer the rest. |
| 5. Handle Task Events with a Discriminated Union | Model created, completed and deleted events as a discriminated union, narrow them with a `switch`, and use `never` to make the compiler check every case. |
| 6. Verify Assistant-Written Code with the Compiler | Run `tsc` on an AI assistant's import code, fix the errors it reports, and replace `any` and an unchecked type assertion with `unknown` and type guards. |
| 7. Conclusion and Next Steps | Review the workflow from the lab and find ideas and courses for further practice. |
