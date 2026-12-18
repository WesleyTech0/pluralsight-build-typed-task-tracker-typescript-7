# Step 2: Set Up and Run a TypeScript 7 Project

In this step, you'll install TypeScript 7, create a `tsconfig.json` file, and see the difference between running a TypeScript file and type-checking it.

## Task 2.1: Install TypeScript 7

TypeScript is a development dependency: you need it to check and build the project, but the program doesn't need it at run time.

This environment has no internet connection, so npm installs TypeScript from a package cache stored in the project (`.npm-cache`). The command is the same one you'd use on your own machine.

1. In the **Terminal**, install TypeScript 7:

   ```bash
   npm install -D typescript@7
   ```

2. Confirm the version:

   ```bash
   npx tsc -v
   ```

   The output should start with `Version 7`.

<details>
<summary>Hint</summary>

If `npx tsc -v` shows a version that doesn't start with 7, run `npm install -D typescript@7` again and check that `package.json` lists `"typescript"` under `devDependencies`.

</details>

## Task 2.2: Create and configure `tsconfig.json`

`tsconfig.json` tells the compiler which files to check and which rules to apply.

1. Generate a starter file:

   ```bash
   npx tsc --init
   ```

2. Open `tsconfig.json`. Notice that `"strict": true` is already set. Since TypeScript 6, strict checking is the default, and it's what this lab relies on. The file also turns on `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`, two extra checks that make the compiler stricter about missing values. Leave them on.

3. Under `// File Layout`, uncomment the two lines so they read:

   ```jsonc
   "rootDir": "./src",
   "outDir": "./dist",
   ```

   `rootDir` is where your TypeScript source lives, and `outDir` is where the compiler writes JavaScript.

4. Under `// Environment Settings`, change `"types": []` to:

   ```jsonc
   "types": ["node"],
   ```

   This loads the Node.js type definitions, which the project already has installed. You'll need them in Step 6 to read a file.

5. At the end of `compilerOptions`, after `"skipLibCheck": true,`, add these two options:

   ```jsonc
   "erasableSyntaxOnly": true,
   "rewriteRelativeImportExtensions": true,
   ```

   - `erasableSyntaxOnly` reports an error for any TypeScript syntax that Node.js can't run by deleting the types, such as `enum`. You'll see why this matters in Step 3.
   - `rewriteRelativeImportExtensions` lets you write imports such as `"./tracker.ts"`. Node.js can run those directly, and the compiler rewrites them to `"./tracker.js"` in `dist`.

6. After the closing brace of `compilerOptions`, add a comma and an `include` setting, so the end of the file looks like this:

   ```jsonc
       "erasableSyntaxOnly": true,
       "rewriteRelativeImportExtensions": true,
     },
     "include": ["src"]
   }
   ```

   This limits the compiler to the `src` folder, so it ignores `review` until you're ready for it.

7. Type-check the project:

   ```bash
   npm run check
   ```

   The command should finish with no output. No output means no errors.

<details>
<summary>Hint</summary>

If the check reports that it couldn't read `tsconfig.json`, look for a missing comma between options or a missing quote around a name. The `tsc --init` file allows comments and trailing commas, so you don't need to remove those.

</details>

## Task 2.3: Run a file with Node.js type stripping

Node.js can run a `.ts` file directly. It does this by deleting the type annotations and running what's left. It doesn't check the types first. To see what that means, you'll add a deliberate mistake.

1. Open `src/tracker.ts` and add these two lines:

   ```typescript
   const openTasks: number = "three";
   console.log(`Open tasks: ${openTasks}`);
   ```

   The annotation says `openTasks` is a number, but the value is a string.

2. Run the file with Node.js:

   ```bash
   node src/tracker.ts
   ```

   It prints `Open tasks: three`. Node.js removed `: number` and ran the JavaScript, so the mistake went unnoticed.

3. Now run the compiler:

   ```bash
   npm run check
   ```

   This time you get an error:

   ```
   src/tracker.ts(1,7): error TS2322: Type 'string' is not assignable to type 'number'.
   ```

   The numbers in parentheses are the line and column. `TS2322` is the error code, which you can search for when a message isn't clear.

Running a file and checking it are separate steps. Node.js type stripping is fast and convenient, but only `tsc` tells you whether the types are right.

<details>
<summary>Hint</summary>

The check for this task looks for a variable annotated as `number` and assigned a string. Make sure both lines are in `src/tracker.ts` and that the value is in quotes.

</details>

## Task 2.4: Fix the error and type-check the project

1. Delete the two lines you added to `src/tracker.ts`.
2. Run the check again:

   ```bash
   npm run check
   ```

   It should finish with no output.

You now have a TypeScript 7 project with strict checking, and you know which command catches type errors.
