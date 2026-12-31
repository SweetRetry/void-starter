#!/usr/bin/env node
/**
 * Fail when apps/web/tsconfig.json drops a path alias that Void generated.
 * TypeScript replaces an inherited `paths` instead of merging it, and `skipLibCheck` hides the
 * broken import in `.void/db.d.ts`, so `db` would lose its schema types without an error.
 * Usage: node scripts/void-aliases.js, after `void prepare`.
 */
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { join, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const app = fileURLToPath(new URL("../apps/web/", import.meta.url))
const generatedDir = join(app, ".void")

const generated = JSON.parse(readFileSync(join(generatedDir, "tsconfig.json"), "utf8"))
const effective = JSON.parse(
  execFileSync(join(app, "node_modules/.bin/tsc"), ["--showConfig"], { cwd: app, encoding: "utf8" })
)
const appPaths = effective.compilerOptions.paths ?? {}

const missing = Object.entries(generated.compilerOptions?.paths ?? {}).flatMap(
  ([alias, [target]]) => {
    const wanted = resolve(generatedDir, target)
    const found = appPaths[alias]?.some((path) => resolve(app, path) === wanted)
    return found ? [] : [`  "${alias}": ["./${relative(app, wanted)}"]`]
  }
)

if (missing.length > 0) {
  console.error(
    `apps/web/tsconfig.json overrides Void's path aliases. Add to compilerOptions.paths:\n${missing.join("\n")}`
  )
  process.exit(1)
}
console.log("✓ apps/web/tsconfig.json keeps every Void path alias")
