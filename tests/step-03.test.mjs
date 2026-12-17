// Step 3: Model Task Data with Core Types
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { expectTypes, importSource, readCodeOnly, requireTypeScript } from "./helpers.mjs";

const header = 'import { Status, type Task } from "../../src/tracker.ts";\n';

describe("Step 3: Model Task Data with Core Types", () => {
  test("Task 3.1: Build the Status values and type", async () => {
    requireTypeScript(assert);
    const code = readCodeOnly("src", "tracker.ts");
    assert.doesNotMatch(
      code,
      /\benum\s+\w+/,
      "src/tracker.ts declares an enum. Enums aren't erasable syntax, so use an as const object for Status instead.",
    );
    assert.match(
      code,
      /export\s+const\s+Status\s*=/,
      "src/tracker.ts doesn't export a constant named Status. Add: export const Status = { ... } as const;",
    );
    assert.match(
      code,
      /\}\s*as\s+const\b/,
      "The Status object needs as const after its closing brace, so TypeScript keeps each value as a literal type.",
    );

    let mod;
    try {
      mod = await importSource("tracker.ts");
    } catch (error) {
      assert.fail(`src/tracker.ts couldn't be loaded. Check it for syntax errors.\n\n${error.message}`);
    }
    assert.deepEqual(
      { ...mod.Status },
      { Todo: "todo", InProgress: "in-progress", Done: "done" },
      'Status should have exactly three properties: Todo: "todo", InProgress: "in-progress" and Done: "done".',
    );

    expectTypes(
      assert,
      "step3-status-type",
      `import type { Status } from "../../src/tracker.ts";
const a: Status = "todo";
const b: Status = "in-progress";
const c: Status = "done";
`,
      "The Status type doesn't accept the three status strings. Export it as: export type Status = (typeof Status)[keyof typeof Status];",
    );
    expectTypes(
      assert,
      "step3-status-union",
      `import type { Status } from "../../src/tracker.ts";
// @ts-expect-error
const bad: Status = "archived";
`,
      'The Status type accepts "archived", so it\'s wider than the three values. Make sure the object uses as const and the type is (typeof Status)[keyof typeof Status].',
    );
  });

  test("Task 3.2: Define the Task interface", () => {
    requireTypeScript(assert);
    assert.match(
      readCodeOnly("src", "tracker.ts"),
      /export\s+interface\s+Task\b/,
      "src/tracker.ts doesn't export an interface named Task. Add: export interface Task { ... }",
    );
    expectTypes(
      assert,
      "step3-task-shape",
      `${header}
const minimal: Task = { id: 1, title: "Plan", status: Status.Todo, createdAt: "2026-12-01T09:00:00.000Z" };
const full: Task = {
  id: 2,
  title: "Ship",
  status: "done",
  createdAt: "2026-12-01T09:00:00.000Z",
  dueDate: "2026-12-20",
  tags: ["release"],
};
const id: number = minimal.id;
const title: string = full.title;
`,
      "A Task needs id (number), title (string), status (Status) and createdAt (string). dueDate (string) and tags (string[]) should be optional, marked with ?.",
    );
    expectTypes(
      assert,
      "step3-task-readonly",
      `${header}
const task: Task = { id: 1, title: "Plan", status: "todo", createdAt: "2026-12-01T09:00:00.000Z" };
task.title = "Renamed";
task.status = Status.Done;
// @ts-expect-error
task.id = 2;
// @ts-expect-error
task.createdAt = "2026-12-02T09:00:00.000Z";
`,
      "id and createdAt should be readonly, and title and status should stay writable. Put the readonly modifier in front of id and createdAt only.",
    );
    expectTypes(
      assert,
      "step3-task-required",
      `${header}
// @ts-expect-error
const noTitle: Task = { id: 1, status: "todo", createdAt: "x" };
// @ts-expect-error
const noStatus: Task = { id: 1, title: "Plan", createdAt: "x" };
// @ts-expect-error
const badStatus: Task = { id: 1, title: "Plan", status: "archived", createdAt: "x" };
// @ts-expect-error
const badTags: Task = { id: 1, title: "Plan", status: "todo", createdAt: "x", tags: [1, 2] };
`,
      "The Task interface is too loose. title and status should be required, status should use the Status type, and tags should be string[].",
    );
  });
});
