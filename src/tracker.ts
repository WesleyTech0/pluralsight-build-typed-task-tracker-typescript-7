export const Status = {
  Todo: "todo",
  InProgress: "in-progress",
  Done: "done",
} as const;

export type Status = (typeof Status)[keyof typeof Status];

export interface Task {
  readonly id: number;
  readonly createdAt: string;
  title: string;
  status: Status;
  dueDate?: string;
  tags?: string[];
}

export function addTask(tasks: readonly Task[], title: string): Task[] {
  const nextId = tasks.reduce((max, task) => Math.max(max, task.id), 0) + 1;
  const task: Task = {
    id: nextId,
    title,
    status: Status.Todo,
    createdAt: new Date().toISOString(),
  };
  return [...tasks, task];
}

export function filterByStatus(tasks: readonly Task[], status: Status) {
  return tasks.filter((task) => task.status === status);
}

export function summarize(tasks: readonly Task[]): Record<Status, number> {
  const counts: Record<Status, number> = { todo: 0, "in-progress": 0, done: 0 };
  for (const task of tasks) {
    counts[task.status] += 1;
  }
  return counts;
}

export type TaskEvent =
  | { type: "created"; title: string }
  | { type: "completed"; id: number }
  | { type: "deleted"; id: number };

export function applyEvent(tasks: readonly Task[], event: TaskEvent): Task[] {
  switch (event.type) {
    case "created":
      return addTask(tasks, event.title);
    case "completed":
      return tasks.map((task) =>
        task.id === event.id ? { ...task, status: Status.Done } : task,
      );
    case "deleted":
      return tasks.filter((task) => task.id !== event.id);
    default: {
      const unhandled: never = event;
      throw new Error(`Unhandled event: ${JSON.stringify(unhandled)}`);
    }
  }
}
