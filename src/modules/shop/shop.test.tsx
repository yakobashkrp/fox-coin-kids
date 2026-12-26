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
import { coins } from "../../core/economy";
import { useGame } from "../../core/store";
import { Hub } from "../hub";

const child = () => useGame.getState().profiles[0];
const button = (name: string) =>
  screen.getAllByRole<HTMLButtonElement>("button", { name })[0];
function tap(name: string) {
  const target = button(name);
  fireEvent.pointerDown(target);
  fireEvent.click(target);
}
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));

beforeEach(() => {
  vi.useFakeTimers();
  useGame.setState(useGame.getInitialState(), true);
  useGame.getState().configure({ sfxEnabled: false });
});
afterEach(() => {
  cleanup();
  audio.stop();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("junior может вернуть монету, отменить выбор и заплатить ровно один раз", () => {
  render(<Hub />);
  tap("Магазин");
  expect(screen.getByText(AUDIO_SCRIPT.shop_welcome)).toBeTruthy();
  tap("Хрустящее яблоко");
  tap("Положить монету 1");
  expect(button("Оплатить").disabled).toBe(false);
  tap("Положить монету 1");
  expect(button("Оплатить").disabled).toBe(true);
  tap("Вернуть монету 1");
  expect(button("Оплатить").disabled).toBe(false);
  tap("К витрине");
  expect(child().wallet).toEqual(coins(2));
  tap("Хрустящее яблоко");
  tap("Положить монету 1");
  tap("Оплатить");
  expect(button("Оплатить").disabled).toBe(true);
  tap("Оплатить");
  advance(600);
  expect(child().wallet).toEqual(coins(1));
  expect(child().stats.needsBought).toBe(1);
  expect(screen.getByText(AUDIO_SCRIPT.shop_bought_need)).toBeTruthy();
  tap("Яркий мячик");
  expect(screen.getByText(AUDIO_SCRIPT.shop_not_enough)).toBeTruthy();
  tap("Положить монету 1");
  expect(button("Оплатить").disabled).toBe(true);
});

it("senior слышит накопительный счёт, сдачу и благодарность по очереди", () => {
  const speak = vi.fn();
  vi.stubGlobal("speechSynthesis", {
    speak,
    cancel: vi.fn(),
    getVoices: () => [{ lang: "ru-RU", localService: true }],
  });
  vi.stubGlobal(
    "SpeechSynthesisUtterance",
    class {
      constructor(public text: string) {}
    },
  );
  useGame.setState({
    profiles: [
      { ...child(), ageMode: "senior", wallet: coins(1, 0, 1), satiety: 0 },
    ],
  });
  render(<Hub />);
  tap("Магазин");
  tap("Яркий мячик");
  speak.mockClear();
  tap("Положить монету 1");
  tap("Положить монету 5");
  tap("Оплатить");
  expect(child().wallet).toEqual(coins(1, 1));
  expect(screen.getByLabelText("Кошелёк").textContent).toBe("3");
  expect(document.querySelectorAll(".change-coin")).toHaveLength(2);
  for (const text of [
    "Один!",
    "Шесть!",
    "Отлично! А вот твоя сдача — три монетки!",
    AUDIO_SCRIPT.shop_bought_want,
    AUDIO_SCRIPT.hungry_hint,
  ]) {
    const line = speak.mock.lastCall![0];
    expect(line.text).toBe(text);
    line.onend();
  }
  advance(600);
  expect(button("Яркий мячик, уже в комнате").disabled).toBe(true);
  expect(document.querySelector(".belly-rub")).toBeTruthy();
  tap("Домой");
  expect(speak.mock.lastCall![0].text).toBe(AUDIO_SCRIPT.hungry_hint);
  tap("Яркий мячик");
  expect(child().stats.wantsBought).toBe(1);
  tap("Дела");
  expect(button("Собери урожай").disabled).toBe(false);
});

it("через восемь секунд подсказывает следующий шаг на каждом экране", () => {
  render(<Hub />);
  tap("Магазин");
  advance(7999);
  expect(document.querySelector(".pulse")).toBeNull();
  advance(1);
  expect(button("Хрустящее яблоко").querySelector(".pulse")).toBeTruthy();
  tap("Тёплый супчик");
  expect(document.querySelector(".pulse")).toBeNull();
  advance(8000);
  expect(button("Положить монету 1").querySelector(".pulse")).toBeTruthy();
  tap("Положить монету 1");
  tap("Положить монету 1");
  expect(document.querySelector(".pulse")).toBeNull();
  advance(8000);
  expect(button("Оплатить").querySelector(".pulse")).toBeTruthy();
});
