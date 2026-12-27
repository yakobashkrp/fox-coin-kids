import { createRoot } from "react-dom/client";
import { useEffect } from "react";
import { Hub } from "./modules/hub";
import "./styles/main.css";
import { installAudioUnlock } from "./core/audio/unlock";
import { installTapFallback } from "./components/ui/tap";
import { Capacitor } from "@capacitor/core";
import { startUpdater } from "./core/ota/updater";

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
function App() {
  // Подтверждаем запуск только после успешного первого рендера игры.
  useEffect(() => {
    void startUpdater();
  }, []);
  return <Hub />;
}
createRoot(root).render(<App />);
