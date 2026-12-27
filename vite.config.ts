import { existsSync, readdirSync } from "node:fs";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
const voiceDir = "public/audio/voice";
export default defineConfig({
  define: {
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
          if (id.includes("node_modules")) return "vendor";
        },
      },
    },
  },
  plugins: [
    react(),
    tailwind(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Монетка для Лисёнка",
        short_name: "Лисёнок Тим",
        lang: "ru",
        theme_color: "#ffedc5",
        background_color: "#ffedc5",
        icons: [{ src: "/fox.svg", sizes: "any", type: "image/svg+xml" }],
      },
      workbox: {
        globPatterns: [
          "**/*.{js,css,html,svg,png,webp,woff2,mp3,wav,webmanifest}",
        ],
        maximumFileSizeToCacheInBytes: 10000000,
      },
    }),
  ],
  test: {
    coverage: {
      include: ["src/core/economy/index.ts", "src/core/economy/rounds.ts"],
      thresholds: { 100: true },
    },
  },
});
