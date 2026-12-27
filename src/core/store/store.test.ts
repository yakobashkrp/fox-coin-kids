// @vitest-environment jsdom
import { it, expect, vi } from "vitest";
import { useGame } from "./index";
import { coins } from "../economy";
import { audio } from "../audio";
import { AUDIO_SCRIPT, variants } from "../data/script";
it("профили, сохранение, сытость и переводы", async () => {
  const game = useGame.getState;
  game().finish("harvest");
  game().finish("tidy");
  expect(game().profiles[0].satiety).toBe(2);
  game().buy("food_apple", coins(1));
  expect(game().profiles[0].satiety).toBe(3);
  game().addProfile("Старший", "senior", "🐻");
  game().move(coins(0, 1), "deposit");
  game().move(coins(0, 1), "withdraw");
  expect(game().profiles[1].wallet).toEqual(coins(2, 1));
  for (let i = 0; i < 4; i++) game().addProfile("Тим", "junior", "🦊");
  game().select(0);
  expect(game().profiles).toHaveLength(4);
  expect(game().profiles[0].wallet).toEqual(coins(5));
  vi.resetModules();
  const restored = await import("./index");
  expect(restored.useGame.getState().profiles).toEqual(game().profiles);
});
it("без синтеза речи показывает подсказку разработчику", () => {
  const listener = vi.fn();
  window.addEventListener("subtitle", listener, { once: true });
  audio.speak("welcome");
  expect(variants.welcome.map(key => AUDIO_SCRIPT[key])).toContain(listener.mock.calls[0][0].detail);
});
it("выбирает локальный русский голос", () => {
  const speak = vi.fn();
  vi.stubGlobal("speechSynthesis", {
    cancel: vi.fn(),
    getVoices: () => [{ lang: "ru-RU", localService: true }],
    speak,
  });
  vi.stubGlobal("SpeechSynthesisUtterance", class {});
  try {
    audio.speak("welcome");
    expect(speak).toHaveBeenCalledWith(
      expect.objectContaining({ lang: "ru-RU" }),
    );
  } finally {
    vi.unstubAllGlobals();
  }
});
