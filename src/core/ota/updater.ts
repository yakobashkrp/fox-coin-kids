import { Capacitor } from "@capacitor/core";
import { create } from "zustand";
import { gameVersion, manifestUrl } from "./config";

export const useUpdate = create(() => ({
  busy: false,
  message: "",
  pendingId: "",
}));
const failedVersionKey = "fox-ota-failed";

// Локальная сборка без номера запуска предшествует первой публикации.
function parts(version: string) {
  if (!/^\d+\.\d+\.\d+(-\d+)?$/.test(version)) return null;
  const [major, minor, patch, run = 0] = version.split(/[.-]/).map(Number);
  const numbers = [major, minor, patch, run];
  return numbers.every(Number.isSafeInteger) ? numbers : null;
}

export function isNewer(candidate: string, installed: string) {
  const a = parts(candidate);
  const b = parts(installed);
  if (!a || !b) return false;
  const index = a.findIndex((value, i) => value !== b[i]);
  return index >= 0 && a[index] > b[index];
}

async function readManifest() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(manifestUrl + "?t=" + Date.now(), {
      signal: controller.signal,
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Манифест недоступен");
    const { version, url, checksum } = await response.json();
    if (
      typeof version !== "string" ||
      !parts(version) ||
      url !== new URL("bundle.zip", manifestUrl).href ||
      (checksum !== undefined && !/^[a-f0-9]{64}$/.test(checksum))
    )
      throw new Error("Неверный манифест");
    return { version, url, checksum };
  } finally {
    clearTimeout(timer);
  }
}

export async function startUpdater() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const { CapacitorUpdater } = await import("@capgo/capacitor-updater");
    await CapacitorUpdater.notifyAppReady();
  } catch {
    useUpdate.setState({ message: "Не удалось подтвердить запуск" });
    return;
  }
  await checkUpdates();
}

export async function checkUpdates() {
  if (!Capacitor.isNativePlatform() || useUpdate.getState().busy) return;
  useUpdate.setState({ busy: true, message: "Проверяем…" });
  try {
    const { CapacitorUpdater } = await import("@capgo/capacitor-updater");
    // После автоотката не ставим повторно ту же неисправную сборку.
    const failed = await CapacitorUpdater.getFailedUpdate();
    if (failed) localStorage.setItem(failedVersionKey, failed.bundle.version);
    const queued = await CapacitorUpdater.getNextBundle();
    if (queued && isNewer(queued.version, gameVersion)) {
      useUpdate.setState({
        pendingId: queued.id,
        message: "Обновление готово",
      });
      return;
    }
    const manifest = await readManifest();
    if (!isNewer(manifest.version, gameVersion)) {
      useUpdate.setState({ message: "Установлена последняя версия" });
      return;
    }
    if (manifest.version === localStorage.getItem(failedVersionKey)) {
      useUpdate.setState({
        message: "Обновление отменено после ошибки запуска",
      });
      return;
    }
    useUpdate.setState({ message: "Скачиваем…" });
    const { id } = await CapacitorUpdater.download({
      ...manifest,
      url: manifest.url + "?v=" + manifest.version,
    });
    await CapacitorUpdater.next({ id });
    useUpdate.setState({ pendingId: id, message: "Обновление готово" });
  } catch (error) {
    const offline =
      error instanceof TypeError ||
      (error instanceof Error && error.name === "AbortError");
    useUpdate.setState({
      message: offline ? "Нет сети" : "Не удалось проверить обновления",
    });
  } finally {
    useUpdate.setState({ busy: false });
  }
}

export async function applyUpdate() {
  const { busy, pendingId } = useUpdate.getState();
  if (!Capacitor.isNativePlatform() || busy || !pendingId) return;
  useUpdate.setState({ busy: true, message: "Применяем…" });
  try {
    const { CapacitorUpdater } = await import("@capgo/capacitor-updater");
    await CapacitorUpdater.set({ id: pendingId });
  } catch {
    useUpdate.setState({
      busy: false,
      message: "Не удалось применить обновление",
    });
  }
}
