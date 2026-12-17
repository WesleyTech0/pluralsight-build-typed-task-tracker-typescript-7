# Step 1: Introduction

Welcome to **Build a Typed Task Tracker on TypeScript 7**.

Your team is moving its internal tools from JavaScript to TypeScript, and your first assignment is a small command-line task tracker. It stores a list of tasks, applies events as tasks are created, completed or deleted, and prints how many tasks have each status.

A teammate also asked an AI coding assistant to write a function that loads tasks from a JSON file. Before that code is merged, you'll check it with the TypeScript compiler and fix what it finds.

## What you'll build

By the end of this lab, the tracker will:

- Describe each task with a `Task` interface and a `Status` type that allows only `"todo"`, `"in-progress"` and `"done"`.
- Add, filter and summarize tasks with typed functions.
- Handle task events with a discriminated union that the compiler checks for missing cases.
- Load tasks from `data/tasks.json` and reject entries that don't match the `Task` type.

## The starter files

| File | Purpose |
| --- | --- |
| `package.json` | Declares the project as an ES module and defines the `check`, `build` and `start` scripts. TypeScript isn't installed yet. |
| `src/tracker.ts` | An empty file where you'll write the tracker's types and functions. |
| `review/importTasks.ts` | The assistant-written code you'll review in Step 6. It sits outside `src`, so it doesn't affect type checking until then. |
| `data/tasks.json` | Sample tasks. One of them is malformed on purpose. |
| `tests/` | The checks that validate each task. You don't need to edit these. |

The `package.json` scripts are:

| Script | Command | What it does |
| --- | --- | --- |
| `npm run check` | `tsc --noEmit` | Type-checks the project without writing any files. |
| `npm run build` | `tsc` | Type-checks the project and writes JavaScript to `dist`. |
| `npm start` | `tsc && node dist/main.js` | Builds the project, then runs it. |

## Compile time and run time

TypeScript types exist only while the compiler checks your code. When the code runs, Node.js executes plain JavaScript and the types are gone. That's why this lab uses two tools for two jobs:

- **The TypeScript compiler (`tsc`)** reads your types and reports mistakes. It never runs your code.
- **Node.js** runs your code. It can run `.ts` files directly by removing the types, but it doesn't check them.

TypeScript 7 is a new version of the compiler written in Go. It is often about ten times faster than TypeScript 6, and it checks types the same way, so code that compiles cleanly with TypeScript 6 compiles the same way with TypeScript 7.

## Checking your work

Each task in this lab has a check. Select the check for a task after you finish it, and if it fails, read the message: it says what's missing and how to fix it.

You'll use the **Terminal** for commands. Make sure it's open in the project folder before you start Step 2.
