import { applyEvent, summarize } from "./tracker.ts";
import { loadTasks } from "./importTasks.ts";

let tasks = loadTasks("data/tasks.json");
tasks = applyEvent(tasks, { type: "created", title: "Write the TypeScript 7 upgrade notes" });
tasks = applyEvent(tasks, { type: "completed", id: 2 });
tasks = applyEvent(tasks, { type: "deleted", id: 5 });

const summary = summarize(tasks);
console.log("Task summary");
for (const [status, count] of Object.entries(summary)) {
  console.log(`  ${status}: ${count}`);
}
