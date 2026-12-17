// Step 5: Handle Task Events with a Discriminated Union
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { expectTypes, importSource, readCodeOnly, requireTypeScript } from "./helpers.mjs";

const header = 'import { type Task, type TaskEvent, applyEvent } from "../../src/tracker.ts";\n';

const sample = () =>
  Object.freeze([
    Object.freeze({ id: 1, title: "Plan", status: "todo", createdAt: "2026-12-01T09:00:00.000Z" }),
    Object.freeze({ id: 2, title: "Build", status: "in-progress", createdAt: "2026-12-02T09:00:00.000Z" }),
  ]);

async function loadApplyEvent() {
  let mod;
  try {
    mod = await importSource("tracker.ts");
  } catch (error) {
    assert.fail(`src/tracker.ts couldn't be loaded. Check it for syntax errors.\n\n${error.message}`);
  }
  assert.equal(
    typeof mod.applyEvent,
    "function",
    "src/tracker.ts doesn't export a function named applyEvent. Declare it with export function applyEvent(tasks, event).",
  );
  return mod.applyEvent;
}

describe("Step 5: Handle Task Events with a Discriminated Union", () => {
  test("Task 5.1: Define the TaskEvent union", () => {
    requireTypeScript(assert);
    assert.match(
      readCodeOnly("src", "tracker.ts"),
      /export\s+type\s+TaskEvent\s*=/,
      "src/tracker.ts doesn't export a type named TaskEvent. Add: export type TaskEvent = ...",
    );
    expectTypes(
      assert,
      "step5-event-valid",
      `import type { TaskEvent } from "../../src/tracker.ts";
const created: TaskEvent = { type: "created", title: "Plan" };
const completed: TaskEvent = { type: "completed", id: 1 };
const deleted: TaskEvent = { type: "deleted", id: 1 };
`,
      'TaskEvent should accept { type: "created", title }, { type: "completed", id } and { type: "deleted", id }, where title is a string and id is a number.',
    );
    expectTypes(
      assert,
      "step5-event-invalid",
      `import type { TaskEvent } from "../../src/tracker.ts";
// @ts-expect-error
const noTitle: TaskEvent = { type: "created" };
// @ts-expect-error
const wrongField: TaskEvent = { type: "completed", title: "Plan" };
// @ts-expect-error
const unknownType: TaskEvent = { type: "archived", id: 1 };
`,
      'TaskEvent is too loose. Each member needs a literal type property ("created", "completed" or "deleted"), and only the fields for that kind of event.',
    );
  });

  test("Task 5.2: Apply events with a switch", async () => {
    requireTypeScript(assert);
    const applyEvent = await loadApplyEvent();

    let created;
    try {
      created = applyEvent(sample(), { type: "created", title: "Review" });
    } catch (error) {
      assert.fail(`applyEvent threw for a created event: ${error.message}. Return addTask(tasks, event.title) for this case.`);
    }
    assert.equal(created.length, 3, "A created event should return the tasks plus one new task.");
    assert.equal(created.at(-1).title, "Review", "A created event should add a task with the event's title. Reuse addTask.");

    let completed;
    try {
      completed = applyEvent(sample(), { type: "completed", id: 1 });
    } catch (error) {
      assert.fail(
        `applyEvent threw for a completed event: ${error.message}. Don't change the task objects; return a copy with { ...task, status: Status.Done }.`,
      );
    }
    assert.equal(completed.length, 2, "A completed event shouldn't add or remove tasks.");
    assert.equal(completed.find((task) => task.id === 1)?.status, "done", 'A completed event should set that task\'s status to "done".');
    assert.equal(completed.find((task) => task.id === 2)?.status, "in-progress", "A completed event should leave the other tasks unchanged.");

    const deleted = applyEvent(sample(), { type: "deleted", id: 2 });
    assert.deepEqual(
      deleted.map((task) => task.id),
      [1],
      "A deleted event should return the tasks without the one whose id matches the event.",
    );

    assert.match(
      readCodeOnly("src", "tracker.ts"),
      /switch\s*\(\s*event\.type\s*\)/,
      "applyEvent should use switch (event.type) so TypeScript can narrow event in each case.",
    );
    expectTypes(
      assert,
      "step5-apply-types",
      `${header}
const tasks: readonly Task[] = [];
const event: TaskEvent = { type: "deleted", id: 1 };
const next: Task[] = applyEvent(tasks, event);
// @ts-expect-error
applyEvent(tasks, { type: "archived", id: 1 });
`,
      "applyEvent's types don't match. Declare it as applyEvent(tasks: readonly Task[], event: TaskEvent): Task[].",
    );
  });

  test("Task 5.3: Check that every event is handled", async () => {
    requireTypeScript(assert);
    assert.match(
      readCodeOnly("src", "tracker.ts"),
      /:\s*never\s*=\s*event\b/,
      "applyEvent needs a default branch that assigns event to a variable of type never, such as: const unhandled: never = event;",
    );
    const applyEvent = await loadApplyEvent();
    assert.throws(
      () => applyEvent(sample(), { type: "archived", id: 1 }),
      Error,
      "The default branch should throw an Error, so an unexpected event can't pass silently at run time.",
    );
  });
});
