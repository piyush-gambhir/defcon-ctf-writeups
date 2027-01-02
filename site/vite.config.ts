import vinext from "vinext";
import { defineConfig } from "vite";
import { challengeDownloads } from "./build/challenge-downloads-plugin.ts";

// macOS Seatbelt blocks FSEvents, so Codex previews need polling for HMR.
const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === "seatbelt";

export default defineConfig(async () => {
  // Keep Miniflare state project-local. This is a non-secret tool setting;
  // application environment belongs in ignored `.env*` files.
  process.env.MINIFLARE_REGISTRY_PATH ??= ".wrangler/registry";

  // Imported here so that the setting above is in place first.
  const { cloudflare } = await import("@cloudflare/vite-plugin");

  return {
    server: isCodexSeatbeltSandbox
      ? { watch: { useFsEvents: false, usePolling: true } }
      : undefined,
    plugins: [
      vinext(),
      challengeDownloads(),
      cloudflare({
        viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
      }),
    ],
  };
});
