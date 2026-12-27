// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { audio } from "../../core/audio";
import { total } from "../../core/economy";
import { useGame } from "../../core/store";
import { Workshop } from "./index";
import { sounds } from "./NewLessons";

const clips = vi.hoisted(() => ({ play: vi.fn(), unload: vi.fn(), files: [] as string[] }));
vi.mock("howler", () => ({
  Howl: class {
    constructor(options: { src: string[] }) { clips.files.push(options.src[0]); }
    play = clips.play;
    unload = clips.unload;
    stop() { return this; }
  },
}));
vi.mock("../../core/audio", () => ({ audio: { speak: vi.fn(), enqueue: vi.fn(), stop: vi.fn() } }));
vi.mock("../../core/audio/sfx", () => ({ playSfx: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.clearAllMocks();
  clips.files.length = 0;
  useGame.setState(useGame.getInitialState(), true);
});

const tap = (name: string) => fireEvent.click(screen.getByLabelText(name));
const wait = (ms = 550) => act(() => vi.advanceTimersByTime(ms));
const child = () => useGame.getState().profiles[0];
const completed = () => child().stats.choresCompleted;
const modes = ["toddler","junior","senior"] as const;
function start(mode: typeof modes[number], game: string) {
  vi.useFakeTimers();
  useGame.getState().setAgeMode(mode);
  const before = total(child().wallet);
  render(<Workshop home={vi.fn()} idle={false}/>);
  if (game !== "Чистюля") tap("Учимся");
  tap(game);
  return () => {
    expect(completed()).toBe(1);
    expect(total(child().wallet) - before).toBe({ toddler: 1, junior: 2, senior: 4 }[mode]);
  };
}

it.each(modes)("Чистюля %s — инструменты, прогресс и одна награда", mode => {
  const check = start(mode, "Чистюля");
  const objects = [...document.querySelectorAll<HTMLButtonElement>("[data-dirt]")];
  expect(objects).toHaveLength({ toddler: 6, junior: 7, senior: 9 }[mode]);
  if (mode !== "toddler") {
    tap("Ведро");
    fireEvent.click(objects[0]);
    expect(audio.speak).toHaveBeenLastCalledWith("clean_hint");
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("0");
  }
  for (const object of objects) {
    const label = object.getAttribute("aria-label")!;
    if (mode !== "toddler") {
      tap(/Фантик|Бумажка/.test(label) ? "Ведро" :
        mode === "senior" && /Пыль|Крошки/.test(label) ? "Веник" : "Губка");
    }
    fireEvent.click(object);
    expect(screen.queryByLabelText(label)).toBeNull();
  }
  expect(completed()).toBe(0);
  wait();
  expect(audio.speak).toHaveBeenLastCalledWith("clean_won");
  check();
});

it("малыш убирает несколько предметов одним движением", () => {
  const check = start("toddler", "Чистюля");
  const room = screen.getByLabelText("Чистюля").querySelector(".clean-room")!;
  const objects = [...room.querySelectorAll("button")];
  const hit = vi.fn();
  Object.defineProperty(document, "elementFromPoint", { configurable: true, value: hit });
  try {
    fireEvent.pointerDown(objects[0]);
    for (const object of objects.slice(1)) {
      hit.mockReturnValue(object);
      fireEvent(room, new MouseEvent("pointermove", { bubbles: true, buttons: 1 }));
    }
    wait();
    check();
  } finally {
    Reflect.deleteProperty(document, "elementFromPoint");
  }
});

it("без звуков малыш может найти зверька по картинке", () => {
  useGame.getState().configure({ sfxEnabled: false });
  start("toddler", "Живой мир");
  wait();
  expect(screen.queryByLabelText("Повторить звук")).toBeNull();
  expect(document.querySelector(".lesson-prompt svg")).toBeTruthy();
  expect(clips.files).toHaveLength(0);
});

it.each(modes)("Живой мир %s — четыре раунда, повтор и выбор ответа", mode => {
  const check = start(mode, "Живой мир");
  for (let i = 0; i < 4; i++) {
    let answer = (mode === "senior" ? ["Ферма","Лес","Море","Арктика"] : ["Морковка","Рыбка","Трава","Мёд"])[i];
    if (mode === "toddler") {
      wait(100);
      expect(clips.play).toHaveBeenCalledTimes(i*2+1);
      tap("Повторить звук");
      expect(clips.play).toHaveBeenCalledTimes(i*2+2);
      answer = Object.entries(sounds).find(([,file]) =>
        clips.files[i] === "/audio/sfx/animals/" + encodeURIComponent(file) + ".mp3")![0];
    }
    const wrong = [...document.querySelectorAll(".lesson-row button")].find(node => node.getAttribute("aria-label") !== answer)!;
    fireEvent.click(wrong);
    expect(screen.getByLabelText(answer).className).toContain("pulse");
    tap(answer);
    tap(answer);
    expect(completed()).toBe(0);
    wait();
  }
  if (mode === "toddler") {
    expect(new Set(clips.files).size).toBe(4);
    expect(clips.unload).toHaveBeenCalledTimes(4);
  }
  check();
});

it.each(modes)("Логика и размеры %s — три задания", mode => {
  const check = start(mode, "Логика и размеры");
  for (let i = 0; i < 3; i++) {
    if (mode === "junior") {
      tap("Большой");
      expect(screen.getByLabelText("Маленький").className).toContain("pulse");
      tap("Маленький");
      tap("Маленький");
      tap("Средний");
      tap("Большой");
    } else {
      const answer = mode === "senior" ? ["Машинка","Мяч","Груша"][i] : ["Большой","Маленький","Большой"][i];
      tap(answer);
      tap(answer);
    }
    expect(completed()).toBe(0);
    wait();
  }
  check();
});
