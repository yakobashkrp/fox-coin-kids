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
import { dreamIds, dreamNames } from "../../core/data/catalog";
import { AUDIO_SCRIPT, voiceScript } from "../../core/data/script";
import { coins } from "../../core/economy";
import { useGame } from "../../core/store";
import { Hub } from "../hub";
import PiggyBank, { dreamStage } from "./index";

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

it("после сна копилка показывает и произносит прибавку один раз", () => {
  const game = useGame.getState();
  game.move(coins(1), "deposit");
  game.sleepNow();
  advance(900000);
  game.wake();
  const speak = vi.spyOn(audio, "speak");
  const bank = <PiggyBank home={vi.fn()} earn={vi.fn()} idle={false}/>;
  const view = render(bank);
  advance(1);
  expect(screen.getByRole("status").textContent).toBe("+1");
  view.unmount();
  render(bank);
  advance(1);
  expect(screen.queryByRole("status")).toBeNull();
  expect(speak).toHaveBeenCalledExactlyOnceWith("piggy_growth");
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
  expect(speak).toHaveBeenCalledWith("dream_rocket_preview");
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

it.each([[0, 0], [4, 0], [5, 25], [9, 25], [10, 50], [14, 50], [15, 75], [19, 75], [20, 100], [21, 100]])(
  "при %i из 20 показывается этап %i", (saved, stage) => {
    expect(dreamStage(saved, 20)).toBe(stage);
    useGame.setState({ profiles: [{ ...child(), selectedDreamId: "dream_bike", piggyBank: coins(saved) }] });
    render(<PiggyBank home={vi.fn()} idle={false} earn={vi.fn()} />);
    const model = screen.getByRole("progressbar");
    expect(model.dataset.stage).toBe(String(stage));
    expect(!!model.querySelector(".glint")).toBe(stage >= 50);
    expect(!!screen.queryByLabelText("Исполнить мечту!")).toBe(stage === 100);
  },
);

it.each(dreamIds)("превью %s и обе реплики для генератора", id => {
  const files = voiceScript();
  for (const key of [`${id}_preview`, `${id}_play`, "piggy_almost"] as const) {
    expect(files[key + ".mp3"]).toBe(AUDIO_SCRIPT[key]);
    expect(files[key + ".mp3"]).toMatch(/\S/);
  }
  const speak = vi.spyOn(audio, "speak");
  render(<PiggyBank home={vi.fn()} idle={false} earn={vi.fn()} />);
  tap(dreamNames[id]);
  expect(speak).toHaveBeenCalledWith(`${id}_preview`);
  expect(document.querySelector(".dream-preview")).toBeTruthy();
  advance(1600);
  expect(document.querySelector(".dream-preview")).toBeNull();
  expect(screen.getByRole("progressbar").dataset.stage).toBe("0");
});

it("подсказка при переходе через три четверти цены ракеты", () => {
  const speak = vi.spyOn(audio, "speak");
  useGame.setState({ profiles: [{ ...child(), selectedDreamId: "dream_rocket", piggyBank: coins(22) }] });
  render(<PiggyBank home={vi.fn()} idle={false} earn={vi.fn()} />);
  tap("Положить монету 1");
  expect(speak).toHaveBeenCalledWith("piggy_almost");
  expect(screen.getByRole("progressbar").dataset.stage).toBe("75");
});
