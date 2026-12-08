import tailwindcss from "@tailwindcss/vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { voidPlugin } from "void"

export default defineConfig(({ command, isPreview }) => {
  // Only dev reaches the deployed Workers AI. Prerendering runs the built Worker in a Vite preview
  // server inside `vite build`, where a remote session would keep the build from exiting, and
  // `pnpm e2e` sets CLOUDFLARE_VITE_FORCE_LOCAL to run dev without a Cloudflare login.
  // `remoteBindings` comes from patches/void@1.13.1.patch until voidzero-dev/void#1087 lands.
  const remoteBindings =
    command === "serve" && !isPreview && process.env.CLOUDFLARE_VITE_FORCE_LOCAL !== "true"

  return {
    resolve: { tsconfigPaths: true },
    plugins: [
      // voidPlugin wraps @cloudflare/vite-plugin and must come before tanstackStart.
      voidPlugin({ remoteBindings }),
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
  }
})
