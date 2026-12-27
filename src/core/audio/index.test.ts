// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { AUDIO_SCRIPT, voiceScript, type Speaker } from "../data/script";
import { Howler } from "howler";
import { audio } from "./index";

class Clip {
  static clips: Clip[] = [];
  events = new Map<string, () => void>();
  play = vi.fn();
  unload = vi.fn();
  constructor(public options: { src: string[]; preload: boolean }) {
    Clip.clips.push(this);
  }
  state = () => "loading";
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
  Howler: { codecs: () => true },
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

it("размечает роли для записей и всех сумм сдачи", () => {
  const speakers: Record<string, Speaker> = {};
  const files = voiceScript(speakers);
  expect(speakers["customer_thanks.mp3"]).toBe("customer");
  expect(speakers["shop_change_2.mp3"]).toBe("shopkeeper");
  expect(files["shop_welcome.mp3"]).toBe(AUDIO_SCRIPT.shop_welcome.text);
});
