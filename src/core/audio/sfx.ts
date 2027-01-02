import { Howl, Howler } from "howler";
import { useGame } from "../store";
import { createPiggyMelody } from "./piggyMelody";

const nextPiggyNote = createPiggyMelody();

type Effect = "tap" | "pickup" | "drop" | "success" | "wrong" | "coin" | "victory" | "tilt" | "bell" | "launch" | "piggyDeposit" | "piggyWithdraw" | "piggyGoal";

const fallback = { tree: "bell", castle: "victory", rocket: "launch" } as const;

export function playFestive(effect: keyof typeof fallback) {
  if (!useGame.getState().settings.sfxEnabled) return;
  let clip: Howl | undefined;
  let finished = false;
  function finish(failed: boolean) {
    if (finished) return;
    finished = true;
    clip?.unload();
    if (failed) void playSfx(fallback[effect]);
  }
  try {
    if (!Howler.codecs("mp3")) return finish(true);
    clip = new Howl({
      src: [import.meta.env.BASE_URL + "audio/sfx/" + effect + ".mp3"],
      volume: 0.34,
      preload: false,
      onend: () => finish(false),
      onloaderror: () => finish(true),
      onplayerror: () => finish(true),
    });
    clip.play();
  } catch {
    finish(true);
  }
}

let lastTone = -Infinity;
let lastContext: AudioContext | undefined;

export async function playSfx(effect: Effect) {
  if (!useGame.getState().settings.sfxEnabled) return;
  try {
    // При первом нажатии Howler создаёт общий контекст без изменения громкости.
    if (!Howler.ctx) Howler.volume();
    const context = Howler.ctx;
    if (!context || context.state === "closed") return;
    if (context.state !== "running") await context.resume();
    if (!useGame.getState().settings.sfxEnabled) return;

    const now = context.currentTime;
    // Не складываем пачку звуков после пробуждения контекста.
    if (context === lastContext && now - lastTone < 0.05) return;
    lastContext = context;
    lastTone = now;
    function tone(
      frequency: number,
      duration: number,
      volume: number,
      delay = 0,
      endFrequency = frequency,
    ) {
      const start = now + delay;
      const end = start + duration;
      const oscillator = context.createOscillator();
      oscillator.type = "sine";
      const envelope = context.createGain();
      oscillator.frequency.setValueAtTime(frequency, start);
      oscillator.frequency.exponentialRampToValueAtTime(endFrequency, end);
      // Плавная атака и затухание убирают щелчки на границах звука.
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(volume * 0.75, start + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.0001, end);
      oscillator.connect(envelope).connect(Howler.masterGain);
      oscillator.start(start);
      oscillator.stop(end);
      oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
    }

    switch (effect) {
      case "piggyDeposit":
      case "piggyWithdraw":
      case "piggyGoal": {
        const frequency = nextPiggyNote(performance.now(), effect === "piggyDeposit");
        if (frequency === null) return;
        const pitch = 0.975 + Math.random() * 0.05;
        const volume = 0.975 + Math.random() * 0.05;
        if (effect === "piggyGoal") {
          [261.63, 329.63, 392].forEach((note) => tone(note * pitch, 0.65, 0.028 * volume));
        } else if (effect === "piggyWithdraw") {
          tone(440 * pitch, 0.28, 0.035 * volume, 0, 293.66 * pitch);
        } else {
          tone(frequency * pitch, 0.3, 0.055 * volume);
        }
        break;
      }
      case "tap":
      case "pickup":
        tone(490, 0.14, 0.09, 0, 220);
        break;
      case "success":
      case "drop":
        tone(660, 0.36, 0.075);
        tone(1324, 0.22, 0.018);
        break;
      case "wrong":
        tone(240, 0.25, 0.085, 0, 125);
        break;
      case "tilt":
        tone(315, 0.29, 0.045, 0, 460);
        break;
      case "coin":
        tone(1175, 0.15, 0.045);
        tone(1568, 0.34, 0.04, 0.055);
        tone(3150, 0.12, 0.008, 0.055);
        break;
      case "bell":
        for (const delay of [0, 0.17]) {
          tone(1140, 0.65, 0.048, delay);
          tone(2830, 0.32, 0.009, delay);
        }
        break;
      case "launch":
        tone(180, 0.72, 0.06, 0, 920);
        tone(420, 0.42, 0.035, 0.32, 1400);
        break;
      case "victory":
        [523, 659, 784, 1047].forEach((frequency, i) =>
          tone(frequency, i === 3 ? 0.45 : 0.23, 0.065, i * 0.125),
        );
        break;
    }
  } catch {
    // Запрет воспроизведения или отсутствие Web Audio не мешают игре.
  }
}
