// @vitest-environment jsdom
import { coins } from "../../core/economy";
import { priceFor } from "../../core/data/catalog";

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { audio } from "../../core/audio";
import { AUDIO_SCRIPT, variants, voiceScript } from "../../core/data/script";
import { nextStory, useGame } from "../../core/store";
import { Hub } from "./index";
import { ParentalGate } from "../../components/parent/ParentalGate";
import { readFileSync } from "node:fs";
import { installTapFallback } from "../../components/ui/tap";
import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";
import { avatars } from "../../components/mascot/Mascot";
import { dreams, dreamNames, extras, isFood, itemNames, shopItems } from "../../core/data/catalog";
import type { DreamId } from "../../core/data/catalog";

vi.mock("@capacitor/app", () => ({
  App: { addListener: vi.fn(), minimizeApp: vi.fn() },
}));

beforeEach(() => {
  useGame.setState(useGame.getInitialState(), true);
  useGame.getState().configure({ sfxEnabled: false });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  audio.stop();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("комната встречает вечер, чудо не мешает мечтам, зимой возвращается звезда", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 6, 1, 18, 59, 59));
  const speak = vi.spyOn(audio, "speak");
  useGame.setState({ profiles: [{ ...useGame.getState().profiles[0],
    treeDecorations: ["star"], completedDreams: ["dream_castle"] }] });
  const { container } = render(<Hub />);
  const pane = container.querySelector<HTMLElement>(".room-window")!;
  expect(pane.dataset.evening).toBe("false");
  act(() => vi.advanceTimersByTime(1000));
  expect(pane.dataset.evening).toBe("true");
  fireEvent.click(screen.getByLabelText("Чудо в окне"));
  expect(pane.querySelector(".rainbow")).toBeTruthy();
  expect(speak).toHaveBeenCalledWith("window_summer");
  fireEvent.click(screen.getByLabelText(dreamNames.dream_castle));
  expect(speak).toHaveBeenCalledWith("dream_castle_play");
  fireEvent.click(screen.getByLabelText("Яблоня"));
  expect(speak).toHaveBeenCalledWith("tree_summer");
  act(() => useGame.getState().configure({ seasonMode: "winter" }));
  expect(container.querySelector(".tree .fir-crown")).toBeTruthy();
});

it("картина и ковёр находятся в непересекающихся областях по обе стороны плинтуса", () => {
  useGame.setState({ profiles: [{ ...useGame.getState().profiles[0],
    ownedItems: ["decor_picture", "decor_rug"], equipped: ["decor_picture", "decor_rug"] }] });
  const css = ["src/styles/main.css", "src/modules/hub/room.css", "src/modules/chores/clean.css"]
    .map(path => readFileSync(path, "utf8")).join("\n");
  const { container } = render(<><style>{css}</style><Hub /></>);
  const room = container.querySelector<HTMLElement>(".room")!;
  const wall = room.querySelector(".room-wall")!;
  const floor = room.querySelector(".room-floor")!;
  expect(wall.querySelector(".decor_picture > svg > [data-item=decor_picture]")).toBeTruthy();
  expect(floor.querySelector(".decor_rug > svg > [data-item=decor_rug]")).toBeTruthy();
  expect(room.querySelectorAll("[data-item=decor_picture]")).toHaveLength(1);
  for (const slot of [wall, floor]) {
    expect(getComputedStyle(slot).overflow).toBe("hidden");
    expect(getComputedStyle(slot).position).toBe("absolute");
  }
  for (const [width, height] of [[1024, 768], [844, 390], [390, 844]]) {
    const share = width < height ? "50%" : "39%";
    room.style.setProperty("--floor", share);
    expect(getComputedStyle(wall).bottom).toBe(share);
    expect(getComputedStyle(floor).height).toBe(share);
    expect(getComputedStyle(floor).bottom).toBe("0px");
  }
});

it("декор пропускает касания, кнопки комнаты доступны", () => {
  const css = ["src/styles/main.css", "src/modules/hub/room.css"]
    .map(path => readFileSync(path, "utf8")).join("\n");
  const { container } = render(<><style>{css}</style><Hub /></>);
  for (const selector of [".rug", ".room-window", ".room-shelf", ".room-cabinet", ".play-row", ".tim svg"]) {
    expect(getComputedStyle(container.querySelector(selector)!).pointerEvents, selector).toBe("none");
  }
  for (const button of container.querySelectorAll(".room button")) {
    expect(getComputedStyle(button).pointerEvents).toBe("auto");
  }
});

it("свободный вход, смена через HUD, ошибка и повтор кода, родительское удержание", () => {
  vi.useFakeTimers();
  const game = useGame.getState();
  game.addProfile("Зоя", "junior", "🐐");
  game.setLock("picture", ["🍎", "⭐", "🎈"]);
  game.addProfile("Лев", "junior", "🐻");
  game.setLock("parent");
  render(<Hub />);
  const tap = (name: string) => fireEvent.click(screen.getByLabelText(name));
  expect(screen.queryByLabelText("Кошелёк")).toBeNull();
  tap("Тим");
  expect(useGame.getState().active).toBe(0);
  tap("Сменить игрока");
  tap("Зоя");
  ["Звёздочка", "Яблоко", "Шарик"].forEach(tap);
  expect(useGame.getState().active).toBe(0);
  act(() => vi.advanceTimersByTime(500));
  ["Яблоко", "Звёздочка", "Шарик"].forEach(tap);
  expect(useGame.getState().active).toBe(1);
  tap("Сменить игрока");
  tap("Лев");
  const gate = screen.getByLabelText(/Вход с родителем/);
  gate.setPointerCapture = vi.fn();
  fireEvent.pointerDown(gate);
  act(() => vi.advanceTimersByTime(2999));
  expect(useGame.getState().active).toBe(1);
  act(() => vi.advanceTimersByTime(1));
  expect(useGame.getState().active).toBe(2);
  expect(screen.getByLabelText("Кошелёк")).toBeTruthy();
});

it("закрепление пропускает список при запуске, сохраняя замок и ручную смену", async () => {
  const game = useGame.getState();
  game.addProfile("Зоя", "junior", "🐐");
  game.configure({ pinProfileOnDevice: true });
  game.setLock("picture", ["🦋", "🦋", "🌸"]);
  await useGame.persist.rehydrate();
  const first = render(<Hub />);
  expect(screen.queryByLabelText("Тим")).toBeNull();
  for (const name of ["Бабочка", "Бабочка", "Цветок", "Сменить игрока", "Тим"]) {
    fireEvent.click(screen.getByLabelText(name));
  }
  expect(useGame.getState().active).toBe(0);
  first.unmount();
  await useGame.persist.rehydrate();
  render(<Hub />);
  expect(screen.getByLabelText("Бабочка")).toBeTruthy();
  expect(screen.queryByLabelText("Кошелёк")).toBeNull();
});

it("замочек в шапке открывается только после непрерывного удержания три секунды", () => {
  vi.useFakeTimers();
  const unlock = vi.fn();
  render(<ParentalGate unlock={unlock} />);
  const lock = screen.getByRole("button", { name: /Родительский уголок/ });
  expect(lock.matches(".hud-button.parent-lock")).toBe(true);
  lock.setPointerCapture = vi.fn();
  fireEvent.pointerDown(lock);
  act(() => vi.advanceTimersByTime(2999));
  fireEvent.lostPointerCapture(lock);
  act(() => vi.advanceTimersByTime(100));
  expect(unlock).not.toHaveBeenCalled();
  fireEvent.pointerDown(lock);
  act(() => vi.advanceTimersByTime(3000));
  expect(unlock).toHaveBeenCalledOnce();
});

it("все игрушки и мечты озвучиваются и проигрывают анимацию один раз за двойной тап", () => {
  vi.useFakeTimers();
  const speak = vi.spyOn(audio, "speak");
  useGame.getState().configure({ seasonMode: "winter" });
  const dreamIds = Object.keys(dreams) as DreamId[];
  useGame.setState({ profiles: [{
    ...useGame.getState().profiles[0], ownedItems: [...extras, ...shopItems],
    equipped: extras, completedDreams: [...dreamIds],
  }] });
  const css = readFileSync("src/modules/hub/room.css", "utf8");
  const { container } = render(<><style>{css}</style><Hub /></>);
  const room = container.querySelector<HTMLElement>(".room")!;
  expect(room.classList.contains("overflow-hidden")).toBe(true);
  const floorItems = ["tree", "dream_bike", "dream_rocket", "need_umbrella", "room-cabinet", "play-row"];
  for (const floor of [39, 50]) {
    room.style.setProperty("--floor", `${floor}%`);
    for (const item of floorItems) {
      const element = room.querySelector(`:scope > .${item}`)!;
      const bottom = getComputedStyle(element).bottom;
      expect(bottom, item).toMatch(/^\d+%$/);
      expect(parseFloat(bottom), item).toBeGreaterThan(0);
      expect(parseFloat(bottom), item).toBeLessThan(floor - 2.5);
    }
    expect(getComputedStyle(room.querySelector(".tree")!).bottom).toBe(`${floor - 6}%`);
  }
  room.style.removeProperty("--floor");
  expect(room.querySelectorAll(".play-row > button")).toHaveLength(3);
  expect(room.querySelector(".room-shelf > .want_helicopter")).toBeTruthy();
  expect(room.querySelector(".room-wall > .decor_picture")).toBeTruthy();
  expect(room.querySelector(".room-floor > .decor_rug")).toBeTruthy();
  expect(getComputedStyle(room.querySelector(".room-floor")!).overflow).toBe("hidden");
  expect(room.querySelector(".room-cabinet > .cabinet-top > .decor_flower + .room-lamp")).toBeTruthy();
  for (const selector of [".garland", ".interior", ".decoration", ".play-row", ".room-window", ".room-cabinet", ".room-shelf", ".room svg"]) {
    const elements = container.querySelectorAll(selector);
    expect(elements.length, selector).toBeGreaterThan(0);
    for (const el of elements) expect(getComputedStyle(el).pointerEvents, selector).toBe("none");
  }
  for (const id of ["dream_castle", "dream_treehouse", "dream_swing"]) {
    expect(container.querySelector(`.room-window button.${id}`)).toBeTruthy();
  }
  expect(container.querySelector(".decor_flower svg")?.getAttribute("preserveAspectRatio")).toBe("xMidYMid meet");
  const toys = ["want_car", "want_ball", "want_helicopter", "need_umbrella"] as const;
  const labels = { ...dreamNames, ...itemNames, tree: "Новогодняя ёлка" };
  for (const id of [...dreamIds, ...toys, "tree"] as const) {
    const spot = screen.getByRole("button", { name: labels[id] });
    expect(getComputedStyle(spot).pointerEvents).toBe("auto");
    speak.mockClear();
    fireEvent.click(spot);
    fireEvent.click(spot);
    expect(spot.dataset.playing).toBe("true");
    expect(speak).toHaveBeenCalledExactlyOnceWith(`${id}_play`);
    act(() => vi.advanceTimersByTime(1500));
    expect(spot.dataset.playing).toBe("false");
    fireEvent.click(spot);
    expect(speak).toHaveBeenCalledTimes(2);
  }
  fireEvent.click(screen.getByLabelText("Лисёнок"));
  expect(speak).toHaveBeenCalledWith("tip");
});

it("при переходе из комнаты в мастерскую тень не дублируется на вложенных SVG", () => {
  const css = readFileSync("src/styles/main.css", "utf8");
  useGame.getState().configure({ voiceEnabled: false });
  const { container } = render(<><style>{css}</style><Hub /></>);
  fireEvent.click(screen.getByLabelText("Дела"));
  const nested = container.querySelector(".cards .tile > svg svg")!;
  expect(getComputedStyle(nested.closest(".tile")!.querySelector("svg")!).filter).toContain("drop-shadow");
  expect(getComputedStyle(nested).filter).not.toContain("drop-shadow");
  fireEvent.click(screen.getByLabelText("Домой"));
  expect(screen.getByLabelText("Лисёнок")).toBeTruthy();
});

it("комната остаётся доступной при отказе записи профиля и нативного моста", async () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("Нет места", "QuotaExceededError");
  });
  vi.spyOn(Capacitor, "isNativePlatform").mockImplementation(() => {
    throw new Error("Мост недоступен");
  });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  useGame.getState().configure({ voiceEnabled: false });
  const { container } = render(<Hub />);
  fireEvent.click(screen.getByLabelText("Лисёнок"));
  expect(container.querySelector(".tim [data-mood=happy]")).toBeTruthy();
  fireEvent.click(screen.getByLabelText("Магазин"));
  expect(container.querySelector(".shop")).toBeTruthy();
  fireEvent.click(screen.getByLabelText("Домой"));
  fireEvent.click(screen.getByLabelText("Альбом"));
  expect(await screen.findByRole("dialog", { name: "Альбом" })).toBeTruthy();
});

it("тап без click открывает магазин, штатный click и перетаскивание не дублируются", ({ onTestFinished }) => {
  vi.useFakeTimers();
  useGame.getState().configure({ voiceEnabled: false });
  const { container } = render(<Hub />);
  installTapFallback(container);
  let button = container.querySelector<HTMLButtonElement>(".tim")!;
  const greet = vi.spyOn(button, "click");
  const touch = { pointerType: "touch", isPrimary: true, pointerId: 1, bubbles: true };
  const send = (type: string, clientX = 0) =>
    fireEvent(button, new PointerEvent(type, { ...touch, clientX }));
  const hitTest = Object.getOwnPropertyDescriptor(document, "elementFromPoint");
  onTestFinished(() => {
    if (hitTest) Object.defineProperty(document, "elementFromPoint", hitTest);
    else Reflect.deleteProperty(document, "elementFromPoint");
  });
  Object.defineProperty(document, "elementFromPoint", { configurable: true, value: () => button });
  send("pointerdown");
  send("pointerup");
  fireEvent.click(button);
  act(() => vi.advanceTimersByTime(500));
  expect(greet).not.toHaveBeenCalled();
  button = screen.getByLabelText("Магазин");
  const activate = vi.spyOn(button, "click");
  send("pointerdown");
  send("pointermove", 25);
  send("pointerup");
  act(() => vi.advanceTimersByTime(500));
  expect(activate).not.toHaveBeenCalled();
  send("pointerdown");
  send("pointerup");
  act(() => vi.advanceTimersByTime(500));
  expect(container.querySelector(".shop")).toBeTruthy();
  expect(activate).toHaveBeenCalledOnce();
});

it("кнопка Android возвращает из игровых зон и не прерывает сон", async () => {
  vi.spyOn(Capacitor, "isNativePlatform").mockReturnValue(true);
  vi.spyOn(Capacitor, "getPlatform").mockReturnValue("android");
  const remove = vi.fn();
  let back!: () => void;
  vi.mocked(App.addListener).mockImplementationOnce(async (event, handler) => {
    expect(event).toBe("backButton");
    back = () => (handler as () => void)();
    return { remove };
  });
  useGame.getState().configure({ voiceEnabled: false });
  const view = render(<Hub />);
  await vi.dynamicImportSettled();
  for (const name of ["Дела", "Магазин", "Копилка"]) {
    fireEvent.click(screen.getByLabelText(name));
    expect(view.container.querySelector("main.room")).toBeNull();
    act(back);
    expect(view.container.querySelector("main.room")).toBeTruthy();
  }
  act(() => useGame.setState({ sleepUntil: Date.now() + 60000 }));
  act(back);
  expect(screen.getByLabelText("До пробуждения")).toBeTruthy();
  expect(App.minimizeApp).not.toHaveBeenCalled();
  view.unmount();
  await Promise.resolve();
  expect(remove).toHaveBeenCalledOnce();
});

it.each(Object.keys(avatars))("в комнате %s видны все постоянные покупки и трофеи", avatarId => {
  const profile = useGame.getState().profiles[0];
  const completedDreams = Object.keys(dreams) as DreamId[];
  const ownedItems = [...extras, ...shopItems.filter(id => !isFood(id))];
  useGame.setState({ profiles: [{
    ...profile, avatarId, ownedItems, completedDreams,
    equipped: extras.filter(id => id !== "wear_crown"),
  }] });
  const { container } = render(<Hub />);
  const art = (id: string) => {
    const parent = id.startsWith("wear_") ? `.tim [data-avatar="${avatarId}"]`
      : id.startsWith("decor_") ? `.interior.${id}` : `:is(.decoration,.dream-spot).${id}`;
    return container.querySelector(`${parent} [data-item="${id}"] :is(path, ellipse, circle, rect)`);
  };
  for (const id of ownedItems) {
    if (id !== "wear_crown") expect(art(id), id).toBeTruthy();
  }
  for (const id of completedDreams) {
    expect(screen.getByLabelText(dreamNames[id]).querySelector("svg path"), id).toBeTruthy();
  }
  act(() => useGame.getState().toggleItem("wear_crown"));
  expect(art("wear_cap")).toBeNull();
  expect(art("wear_crown")).toBeTruthy();
  expect(art("wear_glasses")).toBeTruthy();
  expect(art("wear_scarf")).toBeTruthy();
});

it("смена профиля меняет зверька и доступность подарка в комнате", () => {
  const speak = vi.fn();
  vi.stubGlobal("speechSynthesis", {
    cancel: vi.fn(),
    getVoices: () => [{ lang: "ru-RU", localService: true }],
    speak,
  });
  vi.stubGlobal(
    "SpeechSynthesisUtterance",
    class {
      constructor(public text: string) {}
    },
  );
  const game = useGame.getState();
  game.addBonus(2);
  render(<Hub />);
  for (const [id, animal] of [
    ["🐰", "Зайчонок"],
    ["🐻", "Медвежонок"],
    ["🐼", "Панда"],
  ]) {
    act(() => game.addProfile("Тест", "senior", id));
    expect(
      screen.getByLabelText(animal).querySelector("svg")?.dataset.avatar,
    ).toBe(id);
    expect(screen.queryByLabelText("Подарочный сундучок")).toBeNull();
  }
  act(() => game.select(0));
  expect(screen.getByLabelText("Лисёнок")).toBeTruthy();
  fireEvent.click(screen.getByLabelText("Подарочный сундучок"));
  expect(screen.queryByLabelText("Подарочный сундучок")).toBeNull();
  expect(screen.getByLabelText("Кошелёк").textContent).toBe("4");
  expect(document.querySelectorAll(".wallet-flight")).toHaveLength(2);
  expect(speak).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ text: AUDIO_SCRIPT.parent_bonus, lang: "ru-RU" }),
  );
});

it("после пары дел история ждёт возвращения домой, двойной тап безопасен", () => {
  vi.useFakeTimers();
  const game = useGame.getState();
  const child = () => useGame.getState().profiles[0];
  const tap = (name: string) => fireEvent.click(screen.getByLabelText(name));
  render(<Hub />);
  tap("Дела");
  act(() => game.finish("harvest"));
  expect(nextStory(child())).toBeNull();
  act(() => game.finish("tidy"));
  expect(screen.queryByRole("dialog")).toBeNull();
  tap("Домой");
  expect(screen.getByRole("dialog").getAttribute("aria-label")).toBe(AUDIO_SCRIPT.rain);
  tap("🧵 · 2");
  tap("☂️ · 5");
  expect(child().wallet[1]).toBe(4);
  expect(child().ownedItems).toContain("need_umbrella");
  act(() => vi.advanceTimersByTime(600));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(nextStory(child())).toBeNull();
  expect(JSON.parse(localStorage.getItem("fox-coin-kids")!).state.profiles[0])
    .toMatchObject({ lastStory: 0, pendingStories: 0 });
});

it("пропускает дорогую историю, учитывает вклад и подарок только один раз", () => {
  const child = () => useGame.getState().profiles[0];
  useGame.setState({ profiles: [{ ...child(), pendingStories: 2 }] });
  const game = useGame.getState();
  expect(nextStory(child())).toBe(1);
  expect(game.resolveStory(0, 1)).toBe(false);
  expect(game.resolveStory(1, 1)).toBe(true);
  expect(game.resolveStory(1, 1)).toBe(false);
  expect(child().piggyBank[1]).toBe(2);
  expect(child().stats.coinsSavedTotal).toBe(2);
  expect(child().wallet[1]).toBe(0);
  game.finish("harvest");
  expect(nextStory(child())).toBe(2);
  expect(game.resolveStory(2, 0)).toBe(true);
  expect(child().wallet[1]).toBe(1);
  expect(nextStory(child())).toBeNull();
});

it("тап по зверьку сменяет приветствие, но не обрывает совет", () => {
  audio.speak("welcome");
  const speak = vi.spyOn(audio, "speak");
  render(<Hub />);
  const fox = screen.getByLabelText("Лисёнок");
  fireEvent.click(fox);
  fireEvent.click(fox);
  expect(speak).toHaveBeenCalledExactlyOnceWith("tip");
  speak.mockRestore();
});

it("Козочка и ёлка реагируют отдельно, все фразы есть в сценарии", () => {
  useGame.getState().configure({ seasonMode: "winter" });
  vi.useFakeTimers();
  const files = voiceScript();
  expect(variants.goat_hello).toHaveLength(4);
  for (const key of [...variants.goat_hello, "tree_play", "tree_intro", "tree_budget", "tree_top",
      "tree_retry", "tree_cheaper", "tree_won"] as const) {
    expect(files[key + ".mp3"]).toBe(AUDIO_SCRIPT[key]);
  }
  const speak = vi.spyOn(audio, "speak");
  useGame.getState().addProfile("Зоя", "junior", "🐐");
  render(<Hub />);
  fireEvent.click(screen.getByLabelText("Зоя"));
  const tree = screen.getByRole("button", { name: "Новогодняя ёлка" });
  fireEvent.click(tree);
  fireEvent.click(tree);
  expect(tree.querySelector(".fir-snow")).toBeTruthy();
  expect(speak).toHaveBeenCalledExactlyOnceWith("tree_play");
  fireEvent.click(screen.getByRole("button", { name: "Козочка" }));
  expect(speak).toHaveBeenCalledWith("goat_hello");
  act(() => vi.advanceTimersByTime(1500));
  expect(tree.querySelector(".fir-snow")).toBeNull();
  act(() => useGame.getState().sleepNow());
  expect(screen.getByLabelText("Козочка спит")).toBeTruthy();
  act(() => useGame.getState().setAgeMode("senior"));
  expect(screen.getByLabelText("Козочка")).toBeTruthy();
});

it("декор и звёзды появляются после покупки, лампа переключается вечером", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 0, 1, 20));
  const child = useGame.getState().profiles[0];
  useGame.setState({ profiles: [{ ...child, wallet: coins(60) }] });
  const { container } = render(<Hub />);
  for (const id of [...extras.filter(id => id.startsWith("decor_")), "want_lights" as const]) {
    const slot = () => container.querySelector(".room ." + id);
    expect(slot()).toBeNull();
    act(() => { useGame.getState().buy(id, coins(priceFor(id, child.ageMode))); });
    expect(slot(), id).toBeTruthy();
  }
  const lamp = screen.getByRole("button", { name: "Лампа" });
  expect(lamp.getAttribute("aria-pressed")).toBe("true");
  fireEvent.click(lamp);
  expect(lamp.getAttribute("aria-pressed")).toBe("false");
  fireEvent.click(lamp);
  expect(lamp.getAttribute("aria-pressed")).toBe("true");
});
