import { createRoot } from "react-dom/client";
import { Hub } from "./modules/hub";
import "./styles/main.css";
import { installAudioUnlock } from "./core/audio/unlock";
import { installTapFallback } from "./components/ui/tap";
import { Capacitor } from "@capacitor/core";

// В APK все ресурсы встроены. Старый веб-кэш не должен перекрывать обновление APK.
async function registerOfflineCache() {
  if (Capacitor.isNativePlatform() || !("serviceWorker" in navigator)) return;
  const base = import.meta.env.BASE_URL;
  await navigator.serviceWorker.register(base + "sw.js", { scope: base });
}
if (import.meta.env.PROD)
  void registerOfflineCache().catch(() => console.warn("Не удалось подготовить игру к работе без сети"));
const root = document.getElementById("root")!;
installAudioUnlock();
installTapFallback(root);
createRoot(root).render(<Hub />);
