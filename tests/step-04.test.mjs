// Step 4: Write Typed Functions
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import {
  exists,
  expectTypes,
  importSource,
  readCode,
  readCodeOnly,
  requireTypeScript,
  start,
} from "./helpers.mjs";

const header = (...names) => `import { Status, type Task, ${names.join(", ")} } from "../../src/tracker.ts";\n`;

const sample = () =>
  Object.freeze([
    Object.freeze({ id: 1, title: "Plan", status: "todo", createdAt: "2026-12-01T09:00:00.000Z" }),
    Object.freeze({ id: 4, title: "Build", status: "in-progress", createdAt: "2026-12-02T09:00:00.000Z" }),
    Object.freeze({ id: 2, title: "Ship", status: "done", createdAt: "2026-12-03T09:00:00.000Z" }),
    Object.freeze({ id: 3, title: "Test", status: "todo", createdAt: "2026-12-04T09:00:00.000Z" }),
  ]);

async function loadTracker() {
  try {
    return await importSource("tracker.ts");
  } catch (error) {
    assert.fail(`src/tracker.ts couldn't be loaded. Check it for syntax errors.\n\n${error.message}`);
  }
}

function requireFunction(mod, name) {
  assert.equal(
    typeof mod[name],
    "function",
    `src/tracker.ts doesn't export a function named ${name}. Make sure it's declared with export function ${name}(...).`,
  );
}

describe("Step 4: Write Typed Functions", () => {
  test("Task 4.1: Add tasks without changing the input", async () => {
    requireTypeScript(assert);
    const mod = await loadTracker();
    requireFunction(mod, "addTask");

    let result;
    try {
      result = mod.addTask(sample(), "Review");
    } catch (error) {
      assert.fail(
        `addTask threw an error: ${error.message}. addTask must not change the array it receives. Build a new array with [...tasks, task] instead of calling push.`,
      );
    }
    assert.ok(Array.isArray(result), "addTask should return an array of tasks.");
    assert.equal(result.length, 5, "addTask should return a new array with one more task than it received.");
    const added = result.at(-1);
    assert.equal(added.title, "Review", "The new task should be at the end of the array and use the title passed to addTask.");
    assert.equal(added.status, "todo", 'A new task should start with status "todo" (Status.Todo).');
    assert.equal(added.id, 5, "The new task's id should be one more than the highest id in the list. For this list, that's 5.");
    assert.ok(
      typeof added.createdAt === "string" && !Number.isNaN(Date.parse(added.createdAt)),
      "createdAt should be a date string. Use new Date().toISOString().",
    );
    assert.equal(mod.addTask([], "First").at(0)?.id, 1, "When the list is empty, the first task's id should be 1.");

    expectTypes(
      assert,
      "step4-addtask-types",
      `${header("addTask")}
const existing: readonly Task[] = [];
const next: Task[] = addTask(existing, "Plan");
// @ts-expect-error
addTask(existing, 42);
`,
      "addTask's types don't match. Declare it as addTask(tasks: readonly Task[], title: string): Task[].",
    );
  });

  test("Task 4.2: Filter tasks by status", async () => {
    requireTypeScript(assert);
    const mod = await loadTracker();
    requireFunction(mod, "filterByStatus");

    const todo = mod.filterByStatus(sample(), "todo");
    assert.deepEqual(
      todo.map((task) => task.id),
      [1, 3],
      'filterByStatus(tasks, "todo") should return only the tasks whose status is "todo", in their original order.',
    );
    assert.deepEqual(
      mod.filterByStatus(sample(), "done").map((task) => task.id),
      [2],
      'filterByStatus(tasks, "done") should return only the done tasks.',
    );

    expectTypes(
      assert,
      "step4-filter-types",
      `${header("filterByStatus")}
const tasks: readonly Task[] = [];
const done: Task[] = filterByStatus(tasks, Status.Done);
// @ts-expect-error
filterByStatus(tasks, "archived");
`,
      "filterByStatus's types don't match. The parameters should be (tasks: readonly Task[], status: Status), and the result should be usable as Task[].",
    );

    const code = readCodeOnly("src", "tracker.ts");
    assert.match(
      code,
      /function\s+filterByStatus\s*\([^)]*\)\s*\{/,
      "Leave the return type off filterByStatus so TypeScript infers it. The line should end with ) { rather than ): Task[] {.",
    );
  });

  test("Task 4.3: Summarize tasks by status", async () => {
    requireTypeScript(assert);
    const mod = await loadTracker();
    requireFunction(mod, "summarize");

    assert.deepEqual(
      { ...mod.summarize(sample()) },
      { todo: 2, "in-progress": 1, done: 1 },
      "summarize should return a count for each status. For the sample tasks, that's { todo: 2, \"in-progress\": 1, done: 1 }.",
    );
    assert.deepEqual(
      { ...mod.summarize([]) },
      { todo: 0, "in-progress": 0, done: 0 },
      "summarize([]) should still include every status with a count of 0. Start the counts object with all three keys set to 0.",
    );

    expectTypes(
      assert,
      "step4-summarize-types",
      `${header("summarize")}
const counts: Record<Status, number> = summarize([]);
const todo: number = counts.todo;
// @ts-expect-error
counts.archived;
`,
      "summarize should be declared with the return type Record<Status, number>.",
    );
  });

  test("Task 4.4: Print the summary", () => {
    requireTypeScript(assert);
    assert.ok(exists("src", "main.ts"), "There's no src/main.ts file yet. Create it in the src folder.");
    const imports = readCode("src", "main.ts");
    assert.match(
      imports,
      /import\s*\{[^}]*\bsummarize\b[^}]*\}\s*from\s*["']\.\/tracker\.ts["']/,
      'src/main.ts should import summarize from "./tracker.ts". Include the .ts extension.',
    );
    const result = start();
    assert.ok(
      result.built,
      `npm start couldn't build the project. Fix these compiler errors first:\n\n${result.output}`,
    );
    assert.equal(result.status, 0, `npm start built the project, but dist/main.js failed:\n\n${result.output}`);
    for (const status of ["todo", "in-progress", "done"]) {
      assert.match(
        result.stdout,
        new RegExp(`${status}: \\d+`),
        `The output of npm start should include a line like "${status}: 1". Loop over Object.entries(summary) and log each status and count.`,
      );
    }
  });
});
