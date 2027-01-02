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

it.each([false, true])("Кафе senior=%s — подсказка, один тап и одна награда", senior => {
  const win = vi.fn();
  render(<KitchenGame senior={senior} idle={false} win={win} />);
  const recipe = () => [...document.querySelectorAll(".recipe span")].map(el => el.getAttribute("data-food")!);
  const steps = recipe();
  expect(steps).toHaveLength(senior ? 4 : 3);
  tap(steps[1]);
  expect(playSfx).toHaveBeenLastCalledWith("wrong");
  expect(animate.mock.contexts).toContain(document.querySelector(".recipe .current"));
  expect(document.querySelector(".made")).toBeNull();
  vi.mocked(Math.random).mockReturnValue(.9);
  const count = senior ? 3 : 2;
  for (let dish = 1; dish <= count; dish++) {
    for (const name of recipe()) {
      tap(name);
      tap(name);
      waitForFlight();
    }
    expect(document.querySelectorAll(".made")).toHaveLength(steps.length);
    if (dish < count) {
      expect(win).not.toHaveBeenCalled();
      act(() => vi.advanceTimersByTime(700));
      expect(document.querySelector(".made")).toBeNull();
    }
  }
  expect(win).toHaveBeenCalledOnce();
});

it.each([
  [HarvestGame, 0.4, "Груша", "Корзина для фруктов"],
  [HarvestGame, 0.9, "Тыква", "Корзина для овощей"],
  [TidyGame, 0.9, "Паровоз", "Коробка для транспорта"],
] as const)("набор %s при %s сохраняется до конца хода", (Game, roll, item, goal) => {
  vi.mocked(Math.random).mockReturnValue(roll);
  render(<Game senior idle={false} win={vi.fn()} />);
  vi.mocked(Math.random).mockReturnValue(0);
  const piece = button(item);
  tap(item);
  tap(goal);
  waitForFlight();
  expect(piece.isConnected).toBe(false);
});
