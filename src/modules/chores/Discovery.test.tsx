// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { audio } from "../../core/audio";
import { dilemmas } from "../../core/data/dilemmas";
import { isFood } from "../../core/data/catalog";
import { everydayChoices } from "../../core/economy/learning";
import { useGame } from "../../core/store";
import { Workshop } from "./index";

vi.mock("../../core/audio", () => ({ audio: { speak: vi.fn(), enqueue: vi.fn(), stop: vi.fn() } }));
vi.mock("../../core/audio/sfx", () => ({ playSfx: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.clearAllMocks();
  useGame.setState(useGame.getInitialState(), true);
});

it("оба варианта обеда съедобны в истории и в игре", () => {
  expect(dilemmas.find(d => d.question === "lunch")?.choices.map(c => c.icon)).toEqual(["🍲", "🍭"]);
  const lunch = everydayChoices.find(q => q.cue === "toddler_lunch")!;
  expect([lunch.answer, lunch.other].every(isFood)).toBe(true);
});

const basic = ["Круг", "Квадрат", "Треугольник"];
const colors = ["Красный", "Синий", "Жёлтый"];
it.each([
  ["toddler", "Цвета", colors],
  ["junior", "Цвета", [...colors, "Оранжевый", "Зелёный", "Фиолетовый"]],
  ["senior", "Цвета", ["Зелёный", "Оранжевый", "Фиолетовый", "Розовый", "Голубой"]],
  ["toddler", "Весёлый счёт", ["Много", "Одна"]],
  ["junior", "Весёлый счёт", ["3", "5", "7"]],
  ["senior", "Весёлый счёт", ["5", "3", "3"]],
  ["toddler", "Фигуры и Сортер", basic],
  ["junior", "Фигуры и Сортер", [...basic, "Овал", "Ромб", "Звезда", "Круг", "Треугольник", "Квадрат"]],
  ["senior", "Фигуры и Сортер", ["Квадрат", "Треугольник", "Круг", "Овал", "Звезда"]],
] as const)("%s — %s, ошибка и двойной тап не меняют награду", (mode, game, answers) => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(0);
  useGame.getState().setAgeMode(mode);
  const { container } = render(<Workshop home={vi.fn()} idle={false} />);
  const tap = (label: string) => fireEvent.click(screen.getByLabelText(label));
  const wait = () => act(() => vi.advanceTimersByTime(550));
  const completed = () => useGame.getState().profiles[0].stats.choresCompleted;
  tap("Учимся");
  expect(container.querySelectorAll(".cards button")).toHaveLength(mode === "toddler" ? 8 : 9);
  tap(game);
  if (mode === "toddler" && game === "Весёлый счёт") {
    for (const n of [2,1,3]) {
      tap("Ягодка " + n);
      tap("Ягодка " + n);
      wait();
    }
    expect(vi.mocked(audio.enqueue).mock.calls.slice(0,3)).toEqual(
      [1,2,3].map(value => [{ key: "shop_count", value }]));
  }
  for (const answer of answers) {
    const wrong = [...container.querySelectorAll(".lesson-row button")].find(b => b.getAttribute("aria-label") !== answer)!;
    fireEvent.click(wrong);
    wait();
    expect(screen.getByLabelText(answer).className).toContain("pulse");
    tap(answer);
    tap(answer);
    expect(completed()).toBe(0);
    wait();
  }
  expect(completed()).toBe(1);
});
