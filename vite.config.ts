import { existsSync, readdirSync } from "node:fs";
import { configDefaults, defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import pkg from "./package.json" with { type: "json" };
const voiceDir = "public/audio/voice";
export default defineConfig({
  base: "./",
  define: {
    __GAME_VERSION__: JSON.stringify(process.env.GAME_VERSION || pkg.version),
    __AUDIO_FILES__: JSON.stringify(
      existsSync(voiceDir)
        ? readdirSync(voiceDir).filter((name) => name.endsWith(".mp3"))
        : [],
    ),
  },
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("@capgo/capacitor-updater")) return;
          if (id.includes("node_modules")) return "vendor";
        },
      },
    },
  },
  plugins: [
    react(),
    tailwind(),
    VitePWA({
      scope: "./",
      buildBase: "./",
      registerType: "autoUpdate",
      injectRegister: false,
      manifest: {
        name: "Монетка для Лисёнка",
        short_name: "Лисёнок Тим",
        lang: "ru",
        theme_color: "#ffedc5",
        background_color: "#ffedc5",
        start_url: "./",
        scope: "./",
        display: "standalone",
        icons: [192, 512].map((size) => ({
          src: `./icon-${size}.png`, sizes: `${size}x${size}`, type: "image/png",
        })),
      },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        globPatterns: ["**/*"],
        navigateFallback: "index.html",
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
      },
    }),
  ],
  test: {
    exclude: [...configDefaults.exclude, "android/**"],
    coverage: {
      include: ["src/core/economy/index.ts", "src/core/economy/rounds.ts", "src/core/economy/tree.ts"],
      thresholds: { 100: true },
    },
  },
});
