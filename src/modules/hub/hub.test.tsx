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
import { useGame } from "../../core/store";
import { Hub } from "./index";

beforeEach(() => {
  useGame.setState(useGame.getInitialState(), true);
  useGame.getState().configure({ sfxEnabled: false });
});
afterEach(() => {
  cleanup();
  audio.stop();
  vi.unstubAllGlobals();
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
