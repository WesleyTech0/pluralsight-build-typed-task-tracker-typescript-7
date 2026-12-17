// Step 2: Set Up and Run a TypeScript 7 Project
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import {
  exists,
  readCode,
  readJson,
  requireTypeScript,
  run,
  path,
  tsc,
  typeScriptInstalled,
} from "./helpers.mjs";

const badLine = /:\s*number\s*=\s*["'`]/;

describe("Step 2: Set Up and Run a TypeScript 7 Project", () => {
  test("Task 2.1: Install TypeScript 7", () => {
    const pkg = readJson("package.json");
    assert.ok(
      pkg.devDependencies?.typescript,
      "TypeScript isn't listed under devDependencies in package.json. In the Terminal, run: npm install -D typescript@7",
    );
    assert.ok(
      typeScriptInstalled(),
      "package.json lists TypeScript, but it isn't installed in node_modules. In the Terminal, run: npm install -D typescript@7",
    );
    const { version } = readJson("node_modules", "typescript", "package.json");
    assert.match(
      version,
      /^7\./,
      `The installed TypeScript version is ${version}, but this lab needs TypeScript 7. In the Terminal, run: npm install -D typescript@7`,
    );
  });

  test("Task 2.2: Create and configure tsconfig.json", () => {
    requireTypeScript(assert);
    assert.ok(
      exists("tsconfig.json"),
      "There's no tsconfig.json in the project folder. In the Terminal, run: npx tsc --init",
    );
    const shown = tsc("--showConfig");
    assert.equal(
      shown.status,
      0,
      `TypeScript couldn't read tsconfig.json. Check it for a missing comma or quote.\n\n${shown.output}`,
    );
    const config = JSON.parse(shown.stdout);
    const options = config.compilerOptions ?? {};
    const norm = (value) => String(value ?? "").replace(/^\.\//, "").replace(/\/$/, "");

    assert.equal(
      norm(options.rootDir),
      "src",
      'rootDir isn\'t set to "./src". In tsconfig.json, uncomment the rootDir line under // File Layout.',
    );
    assert.equal(
      norm(options.outDir),
      "dist",
      'outDir isn\'t set to "./dist". In tsconfig.json, uncomment the outDir line under // File Layout.',
    );
    assert.ok(
      Array.isArray(options.types) && options.types.includes("node"),
      'types doesn\'t include "node". In tsconfig.json, change "types": [] to "types": ["node"] so TypeScript loads the Node.js type definitions.',
    );
    assert.notEqual(
      options.strict,
      false,
      "strict is turned off. Leave strict set to true; this lab relies on strict type checking.",
    );
    assert.equal(
      options.verbatimModuleSyntax,
      true,
      "verbatimModuleSyntax should be true. tsc --init sets it for you, so put it back if you removed it.",
    );
    assert.equal(
      options.erasableSyntaxOnly,
      true,
      'erasableSyntaxOnly isn\'t enabled. Add "erasableSyntaxOnly": true to compilerOptions in tsconfig.json.',
    );
    assert.equal(
      options.rewriteRelativeImportExtensions,
      true,
      'rewriteRelativeImportExtensions isn\'t enabled. Add "rewriteRelativeImportExtensions": true to compilerOptions in tsconfig.json.',
    );
    const files = config.files ?? [];
    assert.ok(
      !files.some((file) => !norm(file).startsWith("src/")),
      'TypeScript is including files outside src, such as the review folder. Add "include": ["src"] after the closing brace of compilerOptions in tsconfig.json.',
    );
  });

  test("Task 2.3: Run a file with Node.js type stripping", () => {
    requireTypeScript(assert);
    const code = readCode("src", "tracker.ts");
    if (/export\s+const\s+Status\b/.test(code)) {
      // The learner has already moved on to Step 3.
      return;
    }
    assert.match(
      code,
      badLine,
      'src/tracker.ts doesn\'t contain the deliberate mistake yet. Add a line that assigns a string to a number, such as: const openTasks: number = "three";',
    );
    const node = run(process.execPath, [path("src", "tracker.ts")]);
    assert.equal(
      node.status,
      0,
      `Node.js couldn't run src/tracker.ts. Check the file for syntax errors.\n\n${node.stderr}`,
    );
    const check = tsc("--noEmit");
    assert.match(
      check.output,
      /TS2322/,
      "Running npm run check should report error TS2322 for the string assigned to a number. Make sure the variable is annotated as number and assigned a string.",
    );
  });

  test("Task 2.4: Fix the error and type-check the project", () => {
    requireTypeScript(assert);
    assert.doesNotMatch(
      readCode("src", "tracker.ts"),
      badLine,
      "src/tracker.ts still assigns a string to a number variable. Delete the line (and the console.log that uses it).",
    );
    const check = tsc("--noEmit");
    assert.equal(
      check.status,
      0,
      `npm run check still reports errors. Fix them so the project type-checks cleanly.\n\n${check.output}`,
    );
  });
});
