import { existsSync, readdirSync } from "node:fs";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  define: {
    __AUDIO_FILES__: JSON.stringify(
      existsSync("public/audio") ? readdirSync("public/audio") : [],
    ),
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
      include: ["src/core/economy/index.ts"],
      thresholds: { 100: true },
    },
  },
});
