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

it("старшие игры скрыты у младших, ошибка и двойной тап не дают лишней награды", () => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(0);
  const { container } = render(<Workshop home={vi.fn()} idle={false} />);
  const tap = (name: string) => fireEvent.click(screen.getByLabelText(name));
  const advance = () => act(() => vi.advanceTimersByTime(600));
  expect(container.querySelectorAll(".cards button")).toHaveLength(3);
  act(() => useGame.getState().addProfile("Тим", "senior", "🦊"));
  expect(container.querySelectorAll(".cards button")).toHaveLength(6);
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
