// Shared helpers for the Code Lab checks.
// Checks run with the Node.js test runner: node --test tests/
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const path = (...parts) => join(root, ...parts);
export const exists = (...parts) => existsSync(path(...parts));

const tscBin = path("node_modules", "typescript", "bin", "tsc");

export function readJson(...parts) {
  return JSON.parse(readFileSync(path(...parts), "utf8"));
}

export function readSource(...parts) {
  return exists(...parts) ? readFileSync(path(...parts), "utf8") : "";
}

// Source text without comments, so the scans for `any`, `as` and `!`
// don't match words in comments.
export function readCode(...parts) {
  return readSource(...parts)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
}

export function typeScriptInstalled() {
  return existsSync(tscBin);
}

export function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: root,
    encoding: "utf8",
    timeout: 60_000,
    ...options,
  });
  return {
    status: result.status,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
    output: `${result.stdout ?? ""}${result.stderr ?? ""}`,
  };
}

// Runs the learner's TypeScript compiler with the learner's tsconfig.json.
export function tsc(...args) {
  return run(process.execPath, [tscBin, ...args]);
}

// Builds the project and runs dist/main.js, like `npm start`.
export function start() {
  const build = tsc();
  if (build.status !== 0) {
    return { ...build, built: false };
  }
  return { ...run(process.execPath, [path("dist", "main.js")]), built: true };
}

// Type-checks a snippet of TypeScript against the learner's code with a
// fixed, strict configuration, so a type check doesn't depend on how the
// learner configured tsconfig.json. Snippets import from "../src/...".
// Lines marked with // @ts-expect-error must produce an error.
export function typecheck(name, code) {
  const dir = path(".checks", name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "check.ts"), code);
  writeFileSync(
    join(dir, "tsconfig.json"),
    JSON.stringify(
      {
        compilerOptions: {
          strict: true,
          target: "esnext",
          module: "nodenext",
          noEmit: true,
          allowImportingTsExtensions: true,
          verbatimModuleSyntax: true,
          skipLibCheck: true,
          types: ["node"],
          typeRoots: [path("node_modules", "@types")],
        },
        files: ["check.ts"],
      },
      null,
      2,
    ),
  );
  const result = run(process.execPath, [tscBin, "-p", join(dir, "tsconfig.json")]);
  rmSync(dir, { recursive: true, force: true });
  return { ok: result.status === 0, output: result.output.trim() };
}

// Imports a learner module fresh. Node.js type stripping lets the checks
// import .ts files directly.
export async function importSource(file) {
  const url = pathToFileURL(path("src", file));
  url.searchParams.set("t", String(Date.now()));
  return import(url.href);
}

// Shortens compiler output for a failure message.
export function firstLines(text, count = 6) {
  return text.split("\n").filter(Boolean).slice(0, count).join("\n");
}

// Source text without comments or string contents, for code-pattern checks.
export function readCodeOnly(...parts) {
  return readCode(...parts)
    .replace(/`(?:\\.|[^`\\])*`/g, "``")
    .replace(/"(?:\\.|[^"\\\n])*"/g, '""')
    .replace(/'(?:\\.|[^'\\\n])*'/g, "''");
}

// Fails with the learner-facing message, followed by the compiler output.
export function expectTypes(assert, name, code, message) {
  const result = typecheck(name, code);
  assert.ok(result.ok, `${message}\n\nCompiler output:\n${firstLines(result.output, 8)}`);
}

export function requireTypeScript(assert) {
  assert.ok(
    typeScriptInstalled(),
    "TypeScript isn't installed yet. Complete Task 2.1 first by running: npm install -D typescript@7",
  );
}
