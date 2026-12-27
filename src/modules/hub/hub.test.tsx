// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { audio } from "../../core/audio";
import { AUDIO_SCRIPT } from "../../core/data/script";
import { nextStory, useGame } from "../../core/store";
import { Hub } from "./index";

beforeEach(() => {
  useGame.setState(useGame.getInitialState(), true);
  useGame.getState().configure({ sfxEnabled: false });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  audio.stop();
  vi.unstubAllGlobals();
});

it("смена профиля меняет зверька и доступность подарка в комнате", () => {
  const speak = vi.fn();
  vi.stubGlobal("speechSynthesis", {
    cancel: vi.fn(),
    getVoices: () => [{ lang: "ru-RU", localService: true }],
    speak,
  });
  vi.stubGlobal(
    "SpeechSynthesisUtterance",
    class {
      constructor(public text: string) {}
    },
  );
  const game = useGame.getState();
  game.addBonus(2);
  render(<Hub />);
  for (const [id, animal] of [
    ["🐰", "Зайчонок"],
    ["🐻", "Медвежонок"],
    ["🐼", "Панда"],
  ]) {
    act(() => game.addProfile("Тест", "senior", id));
    expect(
      screen.getByLabelText(animal).querySelector("svg")?.dataset.avatar,
    ).toBe(id);
    expect(screen.queryByLabelText("Подарочный сундучок")).toBeNull();
  }
  act(() => game.select(0));
  expect(screen.getByLabelText("Лисёнок")).toBeTruthy();
  fireEvent.click(screen.getByLabelText("Подарочный сундучок"));
  expect(screen.queryByLabelText("Подарочный сундучок")).toBeNull();
  expect(screen.getByLabelText("Кошелёк").textContent).toBe("4");
  expect(document.querySelectorAll(".wallet-flight")).toHaveLength(2);
  expect(speak).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ text: AUDIO_SCRIPT.parent_bonus, lang: "ru-RU" }),
  );
});

it("после пары дел история ждёт возвращения домой, двойной тап безопасен", () => {
  vi.useFakeTimers();
  const game = useGame.getState();
  const child = () => useGame.getState().profiles[0];
  const tap = (name: string) => fireEvent.click(screen.getByLabelText(name));
  render(<Hub />);
  tap("Дела");
  act(() => game.finish("harvest"));
  expect(nextStory(child())).toBeNull();
  act(() => game.finish("tidy"));
  expect(screen.queryByRole("dialog")).toBeNull();
  tap("Домой");
  expect(screen.getByRole("dialog").getAttribute("aria-label")).toBe(AUDIO_SCRIPT.rain);
  tap("🧵 · 2");
  tap("☂️ · 5");
  expect(child().wallet[1]).toBe(4);
  expect(child().ownedItems).toContain("need_umbrella");
  act(() => vi.advanceTimersByTime(600));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(nextStory(child())).toBeNull();
  expect(JSON.parse(localStorage.getItem("fox-coin-kids")!).state.profiles[0])
    .toMatchObject({ lastStory: 0, pendingStories: 0 });
});

it("пропускает дорогую историю, учитывает вклад и подарок только один раз", () => {
  const child = () => useGame.getState().profiles[0];
  useGame.setState({ profiles: [{ ...child(), pendingStories: 2 }] });
  const game = useGame.getState();
  expect(nextStory(child())).toBe(1);
  expect(game.resolveStory(0, 1)).toBe(false);
  expect(game.resolveStory(1, 1)).toBe(true);
  expect(game.resolveStory(1, 1)).toBe(false);
  expect(child().piggyBank[1]).toBe(2);
  expect(child().stats.coinsSavedTotal).toBe(2);
  expect(child().wallet[1]).toBe(0);
  game.finish("harvest");
  expect(nextStory(child())).toBe(2);
  expect(game.resolveStory(2, 0)).toBe(true);
  expect(child().wallet[1]).toBe(1);
  expect(nextStory(child())).toBeNull();
});

it("тап по зверьку сменяет приветствие, но не обрывает совет", () => {
  audio.speak("welcome");
  const speak = vi.spyOn(audio, "speak");
  render(<Hub />);
  const fox = screen.getByLabelText("Лисёнок");
  fireEvent.click(fox);
  fireEvent.click(fox);
  expect(speak).toHaveBeenCalledExactlyOnceWith("tip");
  speak.mockRestore();
});
