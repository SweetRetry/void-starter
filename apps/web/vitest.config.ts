import { fileURLToPath } from "node:url"

import { defineConfig } from "vite-plus"

/**
 * Unit tests cover pure modules, so they skip voidPlugin. Loaded from the workspace root, the
 * plugin would scaffold `.void/` and a `void.config.ts` there. Without it, `tsconfigPaths` would
 * load `void/db` from its type declaration, so `@/` is the one alias named here.
 */
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: { name: "web", environment: "node" },
})
