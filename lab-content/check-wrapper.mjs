// Runs this task's check from tests/ and prints a message for the learner.
import { run } from "node:test";
import { readdirSync } from "node:fs";
import { join } from "node:path";

const TASK = "__TASK__";
const PASSED = __PASSED__;
const WORKSPACE = process.env.LAB_WORKSPACE ?? "/home/ps-user/workspace";

process.chdir(WORKSPACE);
const files = readdirSync(join(WORKSPACE, "tests"))
  .filter((f) => f.endsWith(".test.mjs"))
  .map((f) => join(WORKSPACE, "tests", f));

let ran = 0;
const failures = [];
const stream = run({
  files,
  concurrency: 1,
  testNamePatterns: [new RegExp(`^Task ${TASK.replace(".", "\\.")}:`)],
});
stream.on("test:pass", (e) => {
  if (e.name.startsWith(`Task ${TASK}:`) && !e.skip && !e.todo) ran++;
});
stream.on("test:fail", (e) => {
  if (!e.name.startsWith(`Task ${TASK}:`)) return;
  ran++;
  const err = e.details?.error;
  const msg = err?.cause?.message ?? err?.message ?? "The check failed.";
  failures.push(msg);
});
stream.on("data", () => {});
await new Promise((resolve) => stream.on("end", resolve));

if (ran === 0) {
  console.log("The check for this task didn't run. Save your files and try again.");
  process.exit(1);
} else if (failures.length > 0) {
  console.log(failures[0]);
  process.exit(1);
} else {
  console.log(PASSED);
}
