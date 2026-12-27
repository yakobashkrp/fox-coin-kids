// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { useGame } from "./index";
import { useSessionClock, useDeferSleep } from "./session";

vi.mock("@capacitor/app", () => ({ App: { addListener: vi.fn() } }));

const state = useGame.getState;
const advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

beforeEach(() => {
  vi.useFakeTimers();
  useGame.setState(useGame.getInitialState(), true);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it("по умолчанию через 15 минут игры начинается 15 минут сна", () => {
  expect(state().settings).toMatchObject({
    sessionLimitMinutes: 15,
    sleepDurationMinutes: 15,
  });
  state().advanceSession(899);
  expect(state().sleepUntil).toBeNull();
  state().advanceSession(1);
  expect(state().sleepUntil).toBe(Date.now() + 900_000);
});

it("время родителей исключено, на границе лимита ждём завершения оплаты", () => {
  state().configure({ sessionLimitMinutes: 1 });
  const clock = renderHook(
    ({ parents, busy }) => {
      useDeferSleep(busy);
      return useSessionClock(parents);
    },
    { initialProps: { parents: false, busy: false } },
  );
  advance(59_000);
  clock.rerender({ parents: true, busy: false });
  advance(30_000);
  expect(state().sessionElapsedSec).toBe(59);
  clock.rerender({ parents: false, busy: true });
  advance(1000);
  expect(state().sleepUntil).toBeNull();
  clock.rerender({ parents: false, busy: false });
  advance(1000);
  expect(clock.result.current).toBe("15:00");
});

it("persist восстанавливает срок сна, после него автоматически начинается новая сессия", async () => {
  state().configure({ sleepDurationMinutes: 2 });
  state().advanceSession(900);
  const until = Date.now() + 120_000;
  const saved = localStorage.getItem("fox-coin-kids")!;
  state().wake();
  localStorage.setItem("fox-coin-kids", saved);
  advance(61_000);
  await useGame.persist.rehydrate();
  const clock = renderHook(() => useSessionClock(false));
  expect(state().sleepUntil).toBe(until);
  expect(clock.result.current).toBe("00:59");
  advance(58_999);
  expect(state().sleepUntil).toBe(until);
  advance(1);
  expect(state()).toMatchObject({ sleepUntil: null, sessionElapsedSec: 0 });
  advance(1000);
  expect(state().sessionElapsedSec).toBe(1);
});

it("родитель может досрочно разбудить зверька и обнулить игровое время", () => {
  state().advanceSession(25);
  state().sleepNow();
  expect(state().sleepUntil).not.toBeNull();
  state().wake();
  expect(state()).toMatchObject({ sleepUntil: null, sessionElapsedSec: 0 });
});

it("старый нулевой лимит заменяется на 15, явное выключение сохраняется", async () => {
  localStorage.setItem(
    "fox-coin-kids",
    JSON.stringify({
      version: 0,
      state: {
        settings: {
          ...state().settings,
          sessionLimitMinutes: 0,
          sleepDurationMinutes: undefined,
        },
      },
    }),
  );
  await useGame.persist.rehydrate();
  expect(state().settings).toMatchObject({
    sessionLimitMinutes: 15,
    sleepDurationMinutes: 15,
  });
  state().configure({ sessionLimitMinutes: 0 });
  await useGame.persist.rehydrate();
  state().advanceSession(5000);
  expect(state().sleepUntil).toBeNull();
  expect(state().settings.sessionLimitMinutes).toBe(0);
});

it("просроченный сон сбрасывается при загрузке без запуска часов", async () => {
  state().advanceSession(42);
  state().sleepNow();
  vi.setSystemTime(Date.now() + 901000);
  await useGame.persist.rehydrate();
  expect(state()).toMatchObject({ sleepUntil: null, sessionElapsedSec: 0 });
});

it("возврат из фона без промежуточных тиков пересчитывает остаток и будит", () => {
  state().sleepNow();
  const clock = renderHook(() => useSessionClock(false));
  vi.setSystemTime(Date.now() + 870100);
  act(() => { document.dispatchEvent(new Event("visibilitychange")); });
  expect(clock.result.current).toBe("00:30");
  vi.setSystemTime(Date.now() + 30000);
  act(() => { window.dispatchEvent(new Event("focus")); });
  expect(clock.result.current).toBeNull();
  expect(state().sessionElapsedSec).toBe(0);
});

it("нативное возобновление будит и отписывает слушателя", async () => {
  vi.spyOn(Capacitor, "isNativePlatform").mockReturnValue(true);
  const remove = vi.fn();
  let resume!: () => void;
  vi.mocked(App.addListener).mockImplementationOnce(async (_, listener) => {
    resume = () => (listener as unknown as (s: { isActive: boolean }) => void)({ isActive: true });
    return { remove };
  });
  state().sleepNow();
  const clock = renderHook(() => useSessionClock(true));
  await vi.dynamicImportSettled();
  vi.setSystemTime(Date.now() + 901000);
  act(resume);
  await Promise.resolve();
  expect(clock.result.current).toBeNull();
  expect(remove).toHaveBeenCalledOnce();
});

it("смена профиля и возраста обнуляет сон и долю предыдущей сессии", () => {
  const clock = renderHook(() => useSessionClock(false));
  for (const change of [
    () => state().addProfile("Зоя", "junior", "🐐"),
    () => state().setAgeMode("senior"),
    () => state().select(0),
    () => state().removeProfile("1"),
  ]) {
    advance(2500);
    act(() => state().sleepNow());
    expect(clock.result.current).not.toBeNull();
    act(change);
    expect(clock.result.current).toBeNull();
    expect(state()).toMatchObject({ sessionElapsedSec: 0, sleepUntil: null });
  }
  advance(2500);
  act(() => state().setAgeMode("junior"));
  expect(state().sessionElapsedSec).toBe(0);
});
