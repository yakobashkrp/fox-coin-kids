// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { audio } from "../../core/audio";
import { coins } from "../../core/economy";
import { balanceRound, memoryCards } from "../../core/economy/learning";
import { useGame } from "../../core/store";
import { Workshop } from "./index";

vi.mock("../../core/audio/sfx", () => ({ playSfx: vi.fn() }));
vi.mock("../../core/audio", () => ({ audio: { speak: vi.fn() } }));

const child = () => useGame.getState().profiles[0];
const tap = (name: string) => fireEvent.click(screen.getByLabelText(name));
const wait = (ms = 550) => act(() => vi.advanceTimersByTime(ms));

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(0);
  useGame.setState(useGame.getInitialState(), true);
  useGame.getState().setAgeMode("toddler");
  render(<Workshop home={vi.fn()} idle={false} />);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it("три вкладки переключают набор игр", () => {
  expect(screen.getAllByRole("tab")).toHaveLength(3);
  expect(screen.getByRole("tab", { name: "Дела", selected: true })).toBeTruthy();
  expect(screen.queryByLabelText("Весы")).toBeNull();
  tap("Учимся");
  expect(screen.getByRole("tab", { name: "Учимся", selected: true })).toBeTruthy();
  expect(screen.queryByLabelText("Кафе")).toBeNull();
  expect(screen.getByLabelText("Весы")).toBeTruthy();
});

it.each([
  ["Собери урожай", ["Яблоко", "Груша", "Тыква", "Морковь"], "Корзина для фруктов", "Корзина для овощей"],
  ["Порядок в комнате", ["Мишка", "Мяч", "Машинка", "Паровоз"], "Коробка для мячей и мишек", "Коробка для транспорта"],
] as const)("%s — сортировка по двум корзинам", (game, items, first, second) => {
  tap(game);
  tap(items[0]);
  tap(second);
  wait();
  expect(screen.getByLabelText(items[0]).getAttribute("aria-pressed")).toBe("true");
  tap(first);
  wait();
  for (const item of items.slice(1)) {
    tap(item);
    tap(item === items[1] ? first : second);
    wait();
  }
  expect(child().stats.choresCompleted).toBe(1);
});

it("Кафе — два шага, лишний ингредиент не засчитывается", () => {
  tap("Кафе");
  const steps = [...document.querySelectorAll(".recipe span")].map(el => el.getAttribute("data-food")!);
  expect(steps).toHaveLength(2);
  const extra = [...document.querySelectorAll(".piece")].find(el => !steps.includes(el.getAttribute("aria-label")!))!;
  fireEvent.click(extra);
  tap(steps[1]);
  wait();
  expect(document.querySelectorAll(".recipe .made")).toHaveLength(0);
  tap(steps[0]);
  wait();
  tap(steps[1]);
  tap(steps[1]);
  wait();
  expect(child().stats.choresCompleted).toBe(1);
});

it("ёлка — три свободных тапа, одна награда", () => {
  tap("Наряди ёлку");
  for (const item of ["Бантик", "Бантик", "Синий шар"]) {
    tap(item);
    tap(item);
    expect(child().stats.choresCompleted).toBe(0);
    wait();
  }
  expect(child().wallet).toEqual(coins(3));
  expect(child().stats.choresCompleted).toBe(1);
  expect(child().treeDecorations).toEqual(["bow", "blue", "star"]);
});

it("две пары, при ошибке остаётся первая карточка и подсвечивается пара", () => {
  vi.mocked(Math.random).mockReturnValue(.999);
  tap("Учимся");
  tap("Кладовая памяти");
  expect(memoryCards("toddler")).toHaveLength(4);
  expect(screen.getAllByLabelText(/^Карточка/)).toHaveLength(4);
  tap("Карточка 1");
  tap("Карточка 3");
  wait(1050);
  expect(screen.getByLabelText("Карточка 2").className).toContain("pulse");
  for (const n of [2, 3, 4]) {
    tap("Карточка " + n);
    wait();
  }
  expect(child().stats.choresCompleted).toBe(1);
});

it("весы сравнивают одно яблоко с тремя или четырьмя, ошибка бесплатна", () => {
  for (const round of [0, 1, 2]) {
    const { left, right } = balanceRound("toddler", round, 0);
    expect(Math.min(left, right)).toBe(1);
    expect([3, 4]).toContain(Math.max(left, right));
  }
  tap("Учимся");
  tap("Весы");
  tap("Правая чаша");
  expect(audio.speak).toHaveBeenCalledWith("toddler_retry");
  expect(child().wallet).toEqual(coins(2));
  expect(screen.getByLabelText("Левая чаша").className).toContain("pulse");
  for (const side of ["Левая", "Правая", "Левая"]) {
    tap(side + " чаша");
    wait();
  }
  expect(child().stats.choresCompleted).toBe(1);
});

it.each([
  ["Нужно или Хочу?", ["Шарф", "Тёплый супчик", "Зонтик от дождя"]],
  ["Я — кассир!", ["Монеток: 1", "Монеток: 1", "Монеток: 1"]],
  ["Размен монет", ["Монеток: 1", "Монеток: 2", "Монеток: 1"]],
  ["Выгодная покупка", ["Монеток: 1", "Монеток: 1", "Монеток: 1"]],
] as const)("%s — по два варианта в каждом раунде", (game, answers) => {
  tap(game === "Нужно или Хочу?" ? "Учимся" : "Монетки");
  tap(game);
  for (const answer of answers) {
    expect(document.querySelectorAll(".little-options button")).toHaveLength(2);
    tap(answer);
    wait();
  }
  expect(child().stats.choresCompleted).toBe(1);
});
