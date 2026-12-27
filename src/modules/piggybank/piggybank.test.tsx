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
import PiggyBank from "./index";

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
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it("вход в копилку и подсказка ровно через восемь секунд", async () => {
  const speak = vi.spyOn(audio, "speak");
  render(<Hub />);
  await act(async () => tap("Копилка"));
  expect(speak).toHaveBeenCalledWith("piggy_welcome");
  advance(7999);
  expect(document.querySelector(".pulse")).toBeNull();
  advance(1);
  expect(button("Велосипед").querySelector(".pulse")).toBeTruthy();
  tap("Велосипед");
  expect(document.querySelector(".pulse")).toBeNull();
  advance(8000);
  expect(button("Положить монету 1").querySelector(".pulse")).toBeTruthy();
});

it("защита перевода и выдачи награды, смена мечты при накопленном запасе", () => {
  const speak = vi.spyOn(audio, "speak");
  useGame.setState({ profiles: [{ ...child(), piggyBank: coins(19) }] });
  render(<PiggyBank home={vi.fn()} idle={false} earn={vi.fn()} />);
  tap("Ракета");
  expect(speak).toHaveBeenCalledWith("dream_rocket");
  expect(screen.getByRole("progressbar").getAttribute("aria-valuemax")).toBe("30");
  tap("Положить монету 1");
  expect(speak).toHaveBeenCalledWith("piggy_drop");
  advance(499);
  tap("Положить монету 1");
  expect(child().piggyBank).toEqual(coins(20));
  advance(1);
  tap("Сменить мечту");
  tap("Велосипед");
  tap("Исполнить мечту!");
  expect(speak).toHaveBeenCalledWith("piggy_goal_reached");
  expect(screen.queryByLabelText("Исполнить мечту!")).toBeNull();
  expect(child().wallet).toEqual(coins(1));
  advance(2000);
  expect(button("Велосипед, уже в комнате").disabled).toBe(true);
});

it("сдача летит в кошелёк и озвучивается до поздравления", async () => {
  const enqueue = vi.spyOn(audio, "enqueue");
  useGame.setState({ profiles: [{ ...child(), selectedDreamId: "dream_scooter", piggyBank: coins(7) }] });
  render(<Hub />);
  await act(async () => tap("Копилка"));
  tap("Исполнить мечту!");
  expect(screen.getByLabelText("Кошелёк").textContent).toBe("3");
  expect(
    document.querySelector(".wallet-flight")?.getAttribute("data-value"),
  ).toBe("1");
  expect(enqueue.mock.calls.slice(-3)).toEqual([
    [{ key: "shop_change", value: 1 }],
    [{ key: "piggy_goal_reached" }],
    [{ key: "sticker_unlocked" }],
  ]);
  expect(screen.getByText(/сдача — одна монетка/)).toBeTruthy();
  advance(2000);
  expect(screen.getByText(AUDIO_SCRIPT.piggy_goal_reached)).toBeTruthy();
});

it("незаконченный ремонт сохраняется во время заработка и оплачивается один раз", () => {
  useGame.setState({
    profiles: [
      {
        ...child(),
        ageMode: "senior",
        dayCount: 2,
        wallet: coins(),
        stats: { ...child().stats, wantsBought: 1 },
      },
    ],
  });
  render(<Hub />);
  expect(screen.getByText(AUDIO_SCRIPT.event_tire)).toBeTruthy();
  advance(8000);
  expect(button("Заработать монеты").querySelector(".pulse")).toBeTruthy();
  tap("Заработать монеты");
  expect(button("Собери урожай")).toBeTruthy();
  act(() => useGame.getState().finish("harvest"));
  tap("Домой");
  tap("Оплатить из кошелька");
  expect(screen.getByText(AUDIO_SCRIPT.event_done)).toBeTruthy();
  advance(600);
  expect(child()).toMatchObject({
    wallet: coins(1),
    stats: { emergencyHandled: 1 },
    emergency: null,
  });
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("при пустом кошельке старший может отложить починку и потратить запас", () => {
  useGame.setState({
    profiles: [
      {
        ...child(),
        ageMode: "senior",
        dayCount: 4,
        wallet: coins(),
        piggyBank: coins(0, 0, 1),
        stats: { ...child().stats, needsBought: 1, emergencyHandled: 1 },
      },
    ],
  });
  render(<Hub />);
  expect(screen.getByText(AUDIO_SCRIPT.event_patch)).toBeTruthy();
  tap("Отложить");
  expect(child().piggyBank).toEqual(coins(0, 0, 1));
  tap("Магазин");
  tap("Домой");
  tap("Оплатить из копилки");
  advance(600);
  expect(child()).toMatchObject({
    wallet: coins(),
    piggyBank: coins(0, 1),
    stats: { emergencyHandled: 2 },
    emergency: null,
  });
});
