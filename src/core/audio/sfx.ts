import { Howler } from "howler";
import { useGame } from "../store";

type Effect = "tap" | "pickup" | "drop" | "success" | "wrong" | "coin" | "victory" | "tilt" | "bell" | "launch";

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
      const envelope = context.createGain();
      oscillator.frequency.setValueAtTime(frequency, start);
      oscillator.frequency.exponentialRampToValueAtTime(endFrequency, end);
      // Плавная атака и затухание убирают щелчки на границах звука.
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(volume, start + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.0001, end);
      oscillator.connect(envelope).connect(Howler.masterGain);
      oscillator.start(start);
      oscillator.stop(end);
    }

    switch (effect) {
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
