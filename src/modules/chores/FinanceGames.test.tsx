// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Workshop } from "./index";
import { useGame } from "../../core/store";
import { coins } from "../../core/economy";

vi.mock("../../core/audio/sfx", () => ({ playSfx: vi.fn() }));
vi.mock("../../core/audio", () => ({
  audio: { speak: vi.fn(), enqueue: vi.fn(), stop: vi.fn() },
}));

afterEach(() => {
  cleanup();
  useGame.setState(useGame.getInitialState(), true);
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it.each([false, true])("три раунда весов дают одну награду, старшие %s", senior => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(0);
  if (senior) useGame.getState().setAgeMode("senior");
  render(<Workshop home={vi.fn()} idle={false} />);
  fireEvent.click(screen.getByRole("tab", { name: "Учимся" }));
  fireEvent.click(screen.getByLabelText("Весы"));
  const add = (n: number) => fireEvent.click(screen.getByLabelText("Добавить " + n));
  add(3);
  for (const n of [1, 2, 3]) {
    expect(screen.getByLabelText(`Раунд ${n} из 3`)).toBeTruthy();
    add(senior ? n + 1 : n);
    add(senior ? n + 1 : n);
    act(() => vi.advanceTimersByTime(550));
  }
  expect(useGame.getState().profiles[0].stats.choresCompleted).toBe(1);
});

it("мемори закрывает разные картинки и засчитывает все три пары", () => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(.999);
  render(<Workshop home={vi.fn()} idle={false} />);
  fireEvent.click(screen.getByRole("tab", { name: "Учимся" }));
  fireEvent.click(screen.getByLabelText("Кладовая памяти"));
  const flip = (n: number) => fireEvent.click(screen.getByLabelText("Карточка " + n));
  flip(1);
  flip(3);
  act(() => vi.advanceTimersByTime(1050));
  for (const n of [1, 3, 5]) {
    flip(n);
    flip(n + 1);
    act(() => vi.advanceTimersByTime(550));
  }
  expect(useGame.getState().profiles[0].stats.choresCompleted).toBe(1);
});

it("корзины принимают тап сразу после ошибки", () => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(.999);
  render(<Workshop home={vi.fn()} idle={false} />);
  fireEvent.click(screen.getByRole("tab", { name: "Учимся" }));
  fireEvent.click(screen.getByLabelText("Нужно или Хочу?"));
  fireEvent.click(screen.getByLabelText("Хочу"));
  for (const label of ["Нужно", "Хочу", "Хочу", "Нужно"]) {
    fireEvent.click(screen.getByLabelText(label));
    act(() => vi.advanceTimersByTime(550));
  }
  expect(useGame.getState().profiles[0].stats.choresCompleted).toBe(1);
});

it("старшие игры скрыты у младших, ошибка и двойной тап не дают лишней награды", () => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(0);
  const { container } = render(<Workshop home={vi.fn()} idle={false} />);
  const tap = (name: string) => fireEvent.click(screen.getByLabelText(name));
  const advance = () => act(() => vi.advanceTimersByTime(600));
  expect(container.querySelectorAll(".cards button")).toHaveLength(5);
  tap("Учимся");
  expect(container.querySelectorAll(".cards button")).toHaveLength(8);
  expect(screen.queryByLabelText("Монетки")).toBeNull();
  act(() => useGame.getState().addProfile("Тим", "senior", "🦊"));
  expect(container.querySelectorAll(".cards button")).toHaveLength(8);
  tap("Монетки");
  tap("Я — кассир!");
  tap("Положить монету 5");
  tap("Отдать сдачу");
  advance();
  expect(screen.getByLabelText("Раунд 1 из 3")).toBeTruthy();
  tap("Вернуть монету 5");
  for (const values of [[2], [2, 1], [5, 2]]) {
    values.forEach((value) => tap(`Положить монету ${value}`));
    tap("Отдать сдачу");
    tap("Отдать сдачу");
    expect(useGame.getState().profiles[1].actionsToday).toBe(0);
    advance();
  }
  advance();
  expect(useGame.getState().profiles[1]).toMatchObject({
    wallet: coins(3, 3),
    actionsToday: 1,
    stats: { choresCompleted: 1 },
  });
});
