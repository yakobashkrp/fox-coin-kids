import type { CapacitorConfig } from "@capacitor/cli";

export default {
  appId: "ru.foxcoin.kids",
  appName: "Монетка для Лисёнка",
  webDir: "dist",
  plugins: {
    CapacitorUpdater: {
      autoUpdate: false,
      statsUrl: "",
      updateUrl: "",
      channelUrl: "",
    },
  },
} satisfies CapacitorConfig;
