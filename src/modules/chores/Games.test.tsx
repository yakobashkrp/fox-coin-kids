// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { playSfx } from "../../core/audio/sfx";
import { HarvestGame, TidyGame, KitchenGame } from "./Games";

vi.mock("../../core/audio", () => ({ audio: { speak: vi.fn() } }));
vi.mock("../../core/audio/sfx", () => ({ playSfx: vi.fn() }));
const button = (name: string) => screen.getAllByRole("button", { name })[0];
const tap = (name: string) => fireEvent.click(button(name));
const waitForFlight = () => act(() => vi.advanceTimersByTime(500));
const animate = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(0);
  Object.defineProperty(Element.prototype, "animate", {
    configurable: true,
    value: animate,
  });
});
afterEach(() => {
  cleanup();
  Reflect.deleteProperty(Element.prototype, "animate");
  vi.clearAllMocks();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it.each([
  [HarvestGame, "Яблоко", "Корзина для овощей", "Корзина для фруктов"],
  [TidyGame, "Мишка", "Коробка для книг", "Коробка для мячей и мишек"],
] as const)(
  "%s: выбор и ошибка не дают прогресса, верная цель засчитывается один раз",
  (Game, name, wrong, right) => {
    const win = vi.fn();
    render(<Game senior idle={false} win={win} />);
    const item = button(name);
    tap(name);
    waitForFlight();
    expect(item.getAttribute("aria-pressed")).toBe("true");
    expect(playSfx).toHaveBeenCalledExactlyOnceWith("pickup");
    tap(wrong);
    waitForFlight();
    expect(playSfx).toHaveBeenLastCalledWith("wrong");
    expect(animate.mock.contexts).toEqual([item]);
    expect(document.querySelectorAll(".piece")).toHaveLength(6);
    expect(win).not.toHaveBeenCalled();
    tap(right);
    tap(right);
    waitForFlight();
    expect(item.isConnected).toBe(false);
    expect(document.querySelectorAll(".piece")).toHaveLength(5);
    expect(playSfx).toHaveBeenLastCalledWith("success");
  },
);

it("junior выбирает, меняет и снимает выбор с тремя коробками", () => {
  render(<TidyGame senior={false} idle={false} win={vi.fn()} />);
  tap("Мишка");
  tap("Мяч");
  expect(button("Мишка").getAttribute("aria-pressed")).toBe("false");
  expect(button("Мяч").getAttribute("aria-pressed")).toBe("true");
  tap("Мяч");
  tap("Коробка для мячей и мишек");
  waitForFlight();
  expect(document.querySelectorAll(".piece")).toHaveLength(6);
  tap("Мишка");
  tap("Коробка для мячей и мишек");
  waitForFlight();
  expect(document.querySelectorAll(".piece")).toHaveLength(5);
});

it.each([false, true])(
  "кухня senior=%s: ошибка подсказывает шаг, для успеха нужна тарелка",
  (senior) => {
    const win = vi.fn();
    render(<KitchenGame senior={senior} idle={false} win={win} />);
    tap("Украшение");
    expect(playSfx).toHaveBeenLastCalledWith("wrong");
    expect(animate.mock.contexts).toEqual([
      button("Украшение"),
      document.querySelector(".recipe .current"),
    ]);
    tap("Тарелка");
    waitForFlight();
    expect(document.querySelector(".made")).toBeNull();
    for (const name of ["Основа", "Начинка", "Украшение"]) {
      const item = button(name);
      tap(name);
      waitForFlight();
      expect(item.isConnected).toBe(true);
      expect(item.getAttribute("aria-pressed")).toBe("true");
      tap("Тарелка");
      tap("Тарелка");
      waitForFlight();
      expect(item.isConnected).toBe(false);
    }
    expect(win).toHaveBeenCalledOnce();
  },
);

it.each([
  [HarvestGame, 0.4, "Груша", "Корзина для фруктов"],
  [HarvestGame, 0.9, "Тыква", "Корзина для овощей"],
  [TidyGame, 0.9, "Паровоз", "Коробка для транспорта"],
  [KitchenGame, 0.4, "Яблоко", "Тарелка"],
  [KitchenGame, 0.9, "Основа", "Тарелка"],
] as const)("набор %s при %s сохраняется до конца хода", (Game, roll, item, goal) => {
  vi.mocked(Math.random).mockReturnValue(roll);
  render(<Game senior idle={false} win={vi.fn()} />);
  vi.mocked(Math.random).mockReturnValue(0);
  const piece = button(item);
  tap(item);
  tap(goal);
  waitForFlight();
  expect(piece.isConnected).toBe(false);
  if (Game === KitchenGame) expect(button(roll > 0.5 ? "Помидор" : "Груша")).toBeTruthy();
});

it.each([false, true])("пицца senior=%s требует рецепт по порядку без гриба", senior => {
  vi.mocked(Math.random).mockReturnValue(.9);
  const win = vi.fn();
  render(<KitchenGame senior={senior} idle={false} win={win} />);
  for (const item of ["Гриб", "Сыр", "Основа", "Помидор", "Сыр"]) {
    tap(item);
    tap("Тарелка");
    waitForFlight();
  }
  expect(button("Гриб")).toBeTruthy();
  expect(win).toHaveBeenCalledOnce();
});
