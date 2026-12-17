// Step 6: Verify Assistant-Written Code with the Compiler
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import {
  exists,
  importSource,
  path,
  readCode,
  readCodeOnly,
  requireTypeScript,
  start,
  tsc,
} from "./helpers.mjs";

const sourceFiles = () => readdirSync(path("src")).filter((file) => file.endsWith(".ts"));

async function loadImportTasks() {
  try {
    return await importSource("importTasks.ts");
  } catch (error) {
    assert.fail(`src/importTasks.ts couldn't be loaded. Check it for syntax errors.\n\n${error.message}`);
  }
}

describe("Step 6: Verify Assistant-Written Code with the Compiler", () => {
  test("Task 6.1: Move the assistant's file into src", () => {
    assert.ok(
      exists("src", "importTasks.ts"),
      "src/importTasks.ts doesn't exist. Move review/importTasks.ts into the src folder.",
    );
    assert.ok(
      !exists("review", "importTasks.ts"),
      "review/importTasks.ts is still there. Move the file instead of copying it, so there's only one version.",
    );
  });

  test("Task 6.2: Fix the errors the compiler reported", () => {
    requireTypeScript(assert);
    const code = readCodeOnly("src", "importTasks.ts");
    const raw = readFileSync(path("src", "importTasks.ts"), "utf8");
    assert.doesNotMatch(
      raw,
      /\bdueDte\b/,
      "src/importTasks.ts still uses dueDte. The compiler suggested the correct property name: dueDate.",
    );
    assert.doesNotMatch(
      raw,
      /["']complete["']/,
      'src/importTasks.ts still compares a status to "complete", which isn\'t a Status value. Use Status.Done instead, and import Status from "./tracker.ts".',
    );
    assert.ok(code.length > 0, "src/importTasks.ts is empty.");
    const check = tsc("--noEmit");
    assert.equal(
      check.status,
      0,
      `npm run check still reports errors. Fix each one, then run the check again.\n\n${check.output}`,
    );
  });

  test("Task 6.3: Load the sample data in main.ts", () => {
    requireTypeScript(assert);
    const imports = readCode("src", "main.ts");
    assert.match(
      imports,
      /import\s*\{[^}]*\bloadTasks\b[^}]*\}\s*from\s*["']\.\/importTasks\.ts["']/,
      'src/main.ts should import loadTasks from "./importTasks.ts".',
    );
    assert.match(
      readFileSync(path("src", "main.ts"), "utf8"),
      /loadTasks\(\s*["']data\/tasks\.json["']\s*\)/,
      'src/main.ts should load the sample data with loadTasks("data/tasks.json").',
    );
    const result = start();
    assert.ok(result.built, `npm start couldn't build the project:\n\n${result.output}`);
    assert.equal(result.status, 0, `npm start built the project, but dist/main.js failed:\n\n${result.output}`);
    assert.match(result.stdout, /todo: /, "npm start should print the task summary, with one line per status.");
  });

  test("Task 6.4: Replace any and the type assertion with unknown and narrowing", async () => {
    requireTypeScript(assert);
    for (const file of sourceFiles()) {
      const code = readCodeOnly("src", file);
      assert.doesNotMatch(
        code,
        /\bany\b/,
        `src/${file} still uses any. Declare the parsed JSON as unknown and narrow it with a type guard.`,
      );
      assert.doesNotMatch(
        code,
        /\bas\s+Task\b/,
        `src/${file} still uses a type assertion (as Task or as Task[]). An assertion tells the compiler to trust the data without checking it. Filter with the isTask type guard instead.`,
      );
      assert.doesNotMatch(
        code,
        /[\w)\]]!(?=[.)\];,\s[])/,
        `src/${file} uses a non-null assertion (!). Check for null or undefined explicitly instead.`,
      );
    }

    const mod = await loadImportTasks();
    assert.equal(
      typeof mod.isTask,
      "function",
      "src/importTasks.ts doesn't export a function named isTask. Add: export function isTask(value: unknown): value is Task",
    );
    const valid = { id: 1, title: "Plan", status: "todo", createdAt: "2026-12-01T09:00:00.000Z" };
    assert.equal(mod.isTask(valid), true, "isTask should return true for a task with a number id, string title, valid status and string createdAt.");
    assert.equal(mod.isTask({ ...valid, tags: ["docs"], dueDate: "2026-12-20" }), true, "isTask should accept a task that includes tags and dueDate.");
    const rejects = [
      [null, "null"],
      ["task", "a string"],
      [{ ...valid, id: "1" }, "a task whose id is a string"],
      [{ ...valid, title: 404 }, "a task whose title is a number"],
      [{ ...valid, status: "archived" }, 'a task whose status is "archived"'],
      [{ id: 1, title: "Plan", status: "todo" }, "a task with no createdAt"],
      [{ ...valid, tags: [1] }, "a task whose tags aren't strings"],
    ];
    for (const [value, description] of rejects) {
      assert.equal(mod.isTask(value), false, `isTask should return false for ${description}.`);
    }

    const json = readFileSync(path("data", "tasks.json"), "utf8");
    assert.deepEqual(
      mod.parseTasks(json).map((task) => task.id),
      [1, 2, 3, 5],
      "parseTasks should keep the valid tasks from data/tasks.json and drop the malformed task with id 4.",
    );
    let parsedObject;
    try {
      parsedObject = mod.parseTasks('{"id": 1}');
    } catch (error) {
      assert.fail(`parseTasks threw for JSON that isn't an array: ${error.message}. Return [] when Array.isArray(data) is false.`);
    }
    assert.deepEqual(parsedObject, [], "parseTasks should return [] when the JSON isn't an array.");

    const check = tsc("--noEmit");
    assert.equal(check.status, 0, `npm run check reports errors:\n\n${check.output}`);
    const result = start();
    assert.equal(result.status, 0, `npm start failed:\n\n${result.output}`);
    assert.doesNotMatch(
      result.stdout,
      /NaN|archived/,
      "The summary still includes the malformed task. parseTasks should return only the entries that pass isTask.",
    );
  });
});
