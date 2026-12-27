// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  applyUpdate,
  checkUpdates,
  isNewer,
  startUpdater,
  useUpdate,
} from "./updater";
import { manifestUrl } from "./config";

const { native, plugin } = vi.hoisted(() => ({
  native: vi.fn(),
  plugin: {
    notifyAppReady: vi.fn(),
    getFailedUpdate: vi.fn(),
    getNextBundle: vi.fn(),
    download: vi.fn(),
    next: vi.fn(),
    set: vi.fn(),
  },
}));
vi.mock("@capacitor/core", () => ({ Capacitor: { isNativePlatform: native } }));
vi.mock("@capgo/capacitor-updater", () => ({ CapacitorUpdater: plugin }));
vi.mock("./config", () => ({
  gameVersion: "1.0.0",
  manifestUrl: "https://example.org/game/ota/version.json",
}));

const request = vi.fn();
const url = new URL("bundle.zip", manifestUrl).href;
const version = "1.0.0-12";
beforeEach(() => {
  vi.resetAllMocks();
  useUpdate.setState(useUpdate.getInitialState());
  localStorage.clear();
  native.mockReturnValue(true);
  vi.stubGlobal("fetch", request);
  request.mockResolvedValue({ ok: true, json: async () => ({ version, url }) });
  plugin.download.mockResolvedValue({ id: "new" });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it.each([
  ["1.0.0-1", "1.0.0", true],
  ["1.0.0-10", "1.0.0-9", true],
  ["1.0.0-9", "1.0.0-10", false],
  ["1.10.0", "1.9.9-200", true],
  ["1.0.0-1", "1.0.0-1", false],
  ["1.0.0-999", "1.0.1", false],
  ["2.0.0-beta", "1.0.0", false],
])("Сравнение %s с %s", (a, b, expected) => {
  expect(isNewer(a, b)).toBe(expected);
});

it("В браузере не обращается к сети и плагину", async () => {
  native.mockReturnValue(false);
  await startUpdater();
  await checkUpdates();
  await applyUpdate();
  expect(request).not.toHaveBeenCalled();
  for (const method of Object.values(plugin))
    expect(method).not.toHaveBeenCalled();
});

it("Подтверждает запуск даже без сети и разрешает повторить проверку", async () => {
  request.mockRejectedValueOnce(new TypeError("offline"));
  await startUpdater();
  expect(plugin.notifyAppReady).toHaveBeenCalledBefore(request);
  expect(useUpdate.getState()).toMatchObject({
    busy: false,
    message: "Нет сети",
  });
  expect(plugin.download).not.toHaveBeenCalled();
  await Promise.all([checkUpdates(), checkUpdates()]);
  expect(request).toHaveBeenCalledWith(
    expect.stringMatching(/version\.json\?t=\d+$/),
    expect.anything(),
  );
  expect(plugin.download).toHaveBeenCalledTimes(1);
  expect(plugin.next).toHaveBeenCalledWith({ id: "new" });
  expect(plugin.set).not.toHaveBeenCalled();
  await applyUpdate();
  expect(plugin.set).toHaveBeenCalledWith({ id: "new" });
});

it("Прерывает зависший запрос через пять секунд", async () => {
  vi.useFakeTimers();
  request.mockImplementation(
    (_url, { signal }) =>
      new Promise((_, reject) => {
        signal.addEventListener("abort", () => reject(signal.reason));
      }),
  );
  const checking = checkUpdates();
  await vi.waitFor(() => expect(request).toHaveBeenCalled());
  await vi.advanceTimersByTimeAsync(5000);
  await checking;
  expect(useUpdate.getState().busy).toBe(false);
  expect(plugin.download).not.toHaveBeenCalled();
});

it("Не скачивает уже установленную версию", async () => {
  request.mockResolvedValue({
    ok: true,
    json: async () => ({ version: "1.0.0", url }),
  });
  await startUpdater();
  expect(useUpdate.getState().message).toBe("Установлена последняя версия");
  expect(plugin.download).not.toHaveBeenCalled();
});

it("Не повторяет установку после отката", async () => {
  plugin.getFailedUpdate.mockResolvedValueOnce({ bundle: { version } });
  await startUpdater();
  await checkUpdates();
  expect(plugin.download).not.toHaveBeenCalled();
});

it("Обрабатывает ошибку плагина без перезапуска игры", async () => {
  plugin.next.mockRejectedValueOnce(new Error());
  await startUpdater();
  expect(useUpdate.getState()).toMatchObject({ busy: false, pendingId: "" });
  expect(plugin.set).not.toHaveBeenCalled();
});
