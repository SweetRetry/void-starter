import tailwindcss from "@tailwindcss/vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { voidPlugin } from "void"

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    // voidPlugin wraps @cloudflare/vite-plugin and must come before tanstackStart. Dev reaches the
    // deployed Workers AI; `pnpm e2e` sets CLOUDFLARE_VITE_FORCE_LOCAL to run without a login.
    voidPlugin({
      remoteBindings: process.env.CLOUDFLARE_VITE_FORCE_LOCAL === "true" ? false : undefined,
    }),
    // The blog is static: `/` and every post it links to are prerendered at build and served
    // as assets. The chat app is dynamic, so the crawl stops at it. A post is written as
    // `en/harness.html`, not `en/harness/index.html`, so its URL is served as is instead of
    // redirecting to a trailing slash.
    tanstackStart({
      pages: [{ path: "/" }],
      prerender: {
        enabled: true,
        autoSubfolderIndex: false,
        crawlLinks: true,
        filter: ({ path }) => !path.startsWith("/chat") && !path.startsWith("/c/"),
      },
    }),
    react(),
    tailwindcss(),
  ],
})
