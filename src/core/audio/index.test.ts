// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { dilemmas } from "../data/dilemmas";
import { dreamIds } from "../data/catalog";
import { stickers } from "../store/collection";
import {
  AUDIO_SCRIPT, phrase, pronunciation, variants, voiceFile, voiceScript,
  type Cue, type Line, type Speaker,
} from "../data/script";
import { Howler } from "howler";
import { audio } from "./index";
import { installAudioUnlock } from "./unlock";

class Clip {
  static clips: Clip[] = [];
  events = new Map<string, () => void>();
  play = vi.fn();
  unload = vi.fn();
  constructor(public options: { src: string[]; preload: boolean }) {
    Clip.clips.push(this);
  }
  state() {
    return "loading";
  }
  once(event: string, handler: () => void) {
    this.events.set(event, handler);
    return this;
  }
  off() {
    this.events.clear();
    return this;
  }
}
vi.mock("howler", () => ({
  Howler: { codecs: () => true, volume: vi.fn() },
  get Howl() {
    return Clip;
  },
}));

afterEach(() => {
  vi.restoreAllMocks();
  audio.stop();
  Clip.clips = [];
  vi.unstubAllGlobals();
});

it("все сигналы награды используют общую колоду новых записей", () => {
  for (let i = 0; i < 16; i++) {
    audio.speak((["chore_done", "reward", "well_done"] as const)[i % 3]);
  }
  const files = Clip.clips.map(clip => clip.options.src[0]);
  for (let i = 1; i < files.length; i++) expect(files[i]).not.toBe(files[i - 1]);
  expect(new Set(files.slice(0, 8)).size).toBe(8);
  expect(new Set(files.slice(8)).size).toBe(8);
  expect(files.every(file => /reward_[1-8]\.mp3$/.test(file))).toBe(true);
});

it("разблокировка звука не отменяет касания", () => {
  const listen = vi.spyOn(window, "addEventListener");
  installAudioUnlock();
  for (const type of ["pointerdown", "touchstart", "touchend"]) {
    expect(listen).toHaveBeenCalledWith(type, expect.any(Function), { capture: true, passive: true });
    const event = new Event(type, { bubbles: true, cancelable: true });
    const prevent = vi.spyOn(event, "preventDefault");
    document.body.dispatchEvent(event);
    expect(prevent).not.toHaveBeenCalled();
  }
  expect(Clip.clips[0].play).toHaveBeenCalledOnce();
  Clip.clips[0].events.get("end")!();
});

it("заранее загружает сдачу, но ждёт окончания счёта", async () => {
  audio.enqueue({ key: "shop_count", value: 20 });
  audio.enqueue({ key: "shop_change", value: 2 });
  const [count, change] = Clip.clips;
  expect(count.options).toMatchObject({
    src: ["/audio/voice/count_20.mp3"],
    preload: true,
  });
  expect(change.options.src).toEqual(["/audio/voice/shop_change_2.mp3"]);
  change.events.get("load")!();
  count.events.get("load")!();
  await Promise.resolve();
  expect(count.play).toHaveBeenCalledOnce();
  expect(change.play).not.toHaveBeenCalled();
  count.events.get("end")!();
  await Promise.resolve();
  expect(change.play).toHaveBeenCalledOnce();
  audio.speak("sleep_time");
  expect(change.unload).toHaveBeenCalledOnce();
});

it("отмена во время загрузки исключает запоздалый запуск", async () => {
  vi.spyOn(Math, "random").mockReturnValue(0);
  audio.speak("welcome");
  const [first] = Clip.clips;
  first.events.get("load")!();
  audio.speak("parent_bonus");
  const second = Clip.clips[1];
  second.events.get("load")!();
  await Promise.resolve();
  expect(first.play).not.toHaveBeenCalled();
  expect(second.play).toHaveBeenCalledOnce();
});

it("при недоступной записи переходит на тихий локальный голос", async () => {
  const speak = vi.fn();
  vi.stubGlobal("speechSynthesis", {
    speak,
    cancel: vi.fn(),
    getVoices: () => [{ localService: true, lang: "ru-RU" }],
  });
  vi.stubGlobal(
    "SpeechSynthesisUtterance",
    class {
      constructor(public text: string) {}
    },
  );
  audio.enqueue({ key: "shop_change", value: 1 });
  expect(speak).not.toHaveBeenCalled();
  Clip.clips[0].events.get("loaderror")!();
  await Promise.resolve();
  expect(speak).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({
      text: "Отлично! А вот твоя сдача — одна монетка!",
      volume: 0.6,
    }),
  );
});

it("выбирает разные реплики и освобождает очередь при остановке", () => {
  vi.spyOn(Howler, "codecs").mockReturnValue(false);
  const listener = vi.fn();
  window.addEventListener("subtitle", listener);
  vi.spyOn(Math, "random").mockReturnValue(0).mockReturnValueOnce(0.99);
  audio.speak("tip");
  expect(audio.busy).toBe(true);
  audio.speak("tip");
  expect(listener.mock.calls.map(([e]) => e.detail)).toEqual([AUDIO_SCRIPT.tip_save, AUDIO_SCRIPT.tip]);
  window.removeEventListener("subtitle", listener);
  audio.stop();
  expect(audio.busy).toBe(false);
});

it("ударение леденца остаётся только в озвучке", () => {
  expect(pronunciation("Леденец, леденца, леденцу, леденцом, леденцы!")).toBe(
    "Ледене́ц, леденца́, леденцу́, леденцо́м, леденцы́!");
  for (const key of ["lunch", "lunch_candy"] as const) {
    expect(phrase({ key })).toMatch(/леденец/i);
    expect(voiceScript()[key + ".mp3"]).toMatch(/ледене́ц/i);
  }
});

it("ударение в пицце получает только генератор записи", () => {
  const text = phrase({ key: "pizza_intro" });
  expect(text).toContain("На тесто");
  expect(voiceScript()["pizza_intro.mp3"]).toBe(text.replace("тесто", "те\u0301сто"));
});

it("генератор покрывает все реплики, варианты, дилеммы и роли без коллизий", () => {
  const speakers: Record<string, Speaker> = {};
  const files = voiceScript(speakers);
  const expected = new Set<string>();
  function check(name: string, line: Line) {
    const entry = AUDIO_SCRIPT[line.key];
    expect(expected.has(name), name).toBe(false);
    expected.add(name);
    expect(files[name], name).toBe(typeof entry !== "string" && "ttsText" in entry ? entry.ttsText : pronunciation(phrase(line)));
    expect(files[name]).not.toMatch(/[{}]|^\s*$/);
    expect(speakers[name], name).toBe(typeof entry === "string" ? "fox" : entry.speaker);
  }
  for (const key of Object.keys(AUDIO_SCRIPT) as Cue[]) {
    if (key === "shop_count" || key === "shop_change") {
      check(key + ".mp3", { key, value: 1 });
      for (let value = 1; value <= 20; value++) {
        const line = { key, value };
        check(voiceFile(line), line);
      }
    } else check(voiceFile({ key }), { key });
  }
  expect(new Set(Object.keys(files))).toEqual(expected);
  expect(new Set(variants.tip).size).toBe(8);
  expect(dilemmas).toHaveLength(10);
  const storyKeys = dilemmas.flatMap(({ question, choices }) => [
    question, ...choices.map(choice => choice.reply),
  ]);
  const collectionKeys = [
    "shop_wear", "shop_decor", "bought_wear", "bought_decor", "dressed",
    "placed", "put_away", "album", "sticker_unlocked", ...stickers,
    "big_dream", ...dreamIds, "piggy_ready", "piggy_goal_reached",
  ] as const;
  for (const key of [...Object.values(variants).flat(), ...storyKeys, ...collectionKeys]) {
    expect(files[voiceFile({ key })], key).toBeTruthy();
  }
});

it("повтор из кэша не прерывается запоздалым событием прошлой записи", async () => {
  audio.speak("tip_free");
  const first = Clip.clips[0];
  first.events.get("load")!();
  await Promise.resolve();
  const lateEnd = first.events.get("end")!;
  vi.spyOn(Clip.prototype, "state").mockReturnValue("loaded");
  audio.speak("tip_free");
  const second = Clip.clips[1];
  await Promise.resolve();
  lateEnd();
  expect(second.options.src).toEqual(["/audio/voice/tip_free.mp3"]);
  expect(second.play).toHaveBeenCalledOnce();
  expect(second.unload).not.toHaveBeenCalled();
  second.events.get("end")!();
  expect(audio.busy).toBe(false);
});

it("после ошибки запуска MP3 произносит текст один раз и продолжает очередь", async () => {
  const speak = vi.fn();
  vi.stubGlobal("speechSynthesis", {
    speak, cancel: vi.fn(),
    getVoices: () => [{ localService: true, lang: "ru-RU" }],
  });
  vi.stubGlobal("SpeechSynthesisUtterance", class {
    constructor(public text: string) {}
  });
  audio.speak("dressed");
  audio.enqueue({ key: "placed" });
  const [first, next] = Clip.clips;
  first.events.get("load")!();
  next.events.get("load")!();
  await Promise.resolve();
  first.events.get("playerror")!();
  expect(speak).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ text: AUDIO_SCRIPT.dressed }));
  speak.mock.calls[0][0].onend();
  await Promise.resolve();
  expect(next.play).toHaveBeenCalledOnce();
});
