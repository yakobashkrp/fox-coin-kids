import { Howl } from "howler";
import { AUDIO_SCRIPT } from "../data/script";
import { useGame } from "../store";
type Cue = keyof typeof AUDIO_SCRIPT;
type Line =
  | { key: Exclude<Cue, "shop_count" | "shop_change"> }
  | { key: "shop_count" | "shop_change"; value: number };
declare const __AUDIO_FILES__: string[];
const numbers = [
  "Ноль",
  "Один",
  "Два",
  "Три",
  "Четыре",
  "Пять",
  "Шесть",
  "Семь",
  "Восемь",
  "Девять",
  "Десять",
  "Одиннадцать",
  "Двенадцать",
];
function phrase(line: Line) {
  if (!("value" in line)) return AUDIO_SCRIPT[line.key];
  const n = line.value;
  const number = numbers[n] ?? String(n);
  if (line.key === "shop_count")
    return AUDIO_SCRIPT.shop_count.replace("{number}", number);
  const form = new Intl.PluralRules("ru-RU").select(n);
  const noun =
    form === "one" ? "монетка" : form === "few" ? "монетки" : "монеток";
  const count = n === 1 ? "одна" : n === 2 ? "две" : number.toLowerCase();
  return AUDIO_SCRIPT.shop_change.replace("{amount}", count + " " + noun);
}

export class AudioService {
  private current?: Howl;
  private sequence = 0;
  private queue: Line[] = [];
  private captionTimer = 0;

  stop() {
    ++this.sequence;
    this.queue = [];
    clearTimeout(this.captionTimer);
    this.current?.unload();
    this.current = undefined;
    try {
      window.speechSynthesis?.cancel();
    } catch {}
  }
  speak(key: Exclude<Cue, "shop_count" | "shop_change">) {
    this.stop();
    this.enqueue({ key });
  }
  // Быстрые нажатия не должны обрывать счёт, сдачу и благодарность.
  enqueue(line: Line) {
    if (!useGame.getState().settings.voiceEnabled) return;
    this.queue.push(line);
    if (this.queue.length === 1) this.playNext();
  }
  private playNext() {
    const entry = this.queue[0];
    if (!entry || !useGame.getState().settings.voiceEnabled) return;
    const seq = ++this.sequence;
    const text = phrase(entry);
    const finish = () => {
      if (seq !== this.sequence) return;
      ++this.sequence;
      this.current?.unload();
      this.current = undefined;
      this.queue.shift();
      this.playNext();
    };
    const silent = () => {
      if (seq !== this.sequence) return;
      if (import.meta.env.DEV) {
        window.dispatchEvent(new CustomEvent("subtitle", { detail: text }));
        this.captionTimer = window.setTimeout(
          finish,
          entry.key === "shop_count" ? 450 : 2000,
        );
      } else finish();
    };
    const synth = () => {
      if (seq !== this.sequence) return;
      try {
        const engine = window.speechSynthesis;
        const voice = engine
          .getVoices()
          .find((v) => v.localService && v.lang.replace("_", "-") === "ru-RU");
        if (!voice) return silent();
        const line = new SpeechSynthesisUtterance(text);
        line.lang = "ru-RU";
        line.voice = voice;
        line.onerror = silent;
        line.onend = finish;
        engine.speak(line);
      } catch {
        silent();
      }
    };
    const file =
      entry.key + ("value" in entry ? "_" + entry.value : "") + ".mp3";
    if (!__AUDIO_FILES__.includes(file)) return synth();
    try {
      this.current = new Howl({
        src: ["/audio/" + file],
        onend: finish,
        onloaderror: synth,
        onplayerror: synth,
      });
      this.current.play();
    } catch {
      synth();
    }
  }
}
export const audio = new AudioService();
