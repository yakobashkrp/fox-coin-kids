import { Howl, Howler } from "howler";
import { variants, phrase, pronunciation, voiceFile, type Cue, type Line } from "../data/script";
import { useGame } from "../store";
import { createRewardDeck } from "./rewardDeck";
declare const __AUDIO_FILES__: string[];

// Готовим очередь заранее, не удерживая все декодированные записи в памяти.
function preload(line: Line) {
  const file = voiceFile(line);
  // В dev записи могут появиться уже после запуска Vite.
  if (import.meta.env.PROD && !__AUDIO_FILES__.includes(file)) return;
  try {
    if (!Howler.codecs("mp3")) return;
    const sound = new Howl({
      src: [import.meta.env.BASE_URL + "audio/voice/" + file],
      preload: true,
      volume: 0.75,
    });
    const ready = new Promise<boolean>((resolve) => {
      if (sound.state() === "loaded") return resolve(true);
      sound.once("load", () => resolve(true));
      sound.once("loaderror", () => resolve(false));
    });
    return { sound, ready };
  } catch {
    return;
  }
}

function releaseClip(clip: ReturnType<typeof preload>) {
  try {
    clip?.sound.off().unload();
  } catch {
    // Закрытый аудиоконтекст не должен блокировать следующую реплику.
  }
}

export class AudioService {
  private nextReward = createRewardDeck();
  private sequence = 0;
  private queue: { key: Cue; line: Line; clip: ReturnType<typeof preload> }[] = [];
  private timer = 0;
  private speaking = false;

  get busy() {
    return this.queue.length > 0;
  }
  get playingTip() {
    return this.queue[0]?.key === "tip";
  }
  stop() {
    ++this.sequence;
    for (const { clip } of this.queue) releaseClip(clip);
    this.queue = [];
    clearTimeout(this.timer);
    if (!this.speaking) return;
    this.speaking = false;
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
    const key = line.key;
    if (key === "chore_done" || key === "reward" || key === "well_done") {
      line = { key: this.nextReward() };
    }
    if (!("value" in line) && Object.hasOwn(variants, line.key)) {
      const options = variants[line.key as keyof typeof variants];
      line = { key: options[Math.floor(Math.random() * options.length)] };
    }
    this.queue.push({ key, line, clip: preload(line) });
    if (this.queue.length === 1) this.playNext();
  }
  private playNext() {
    if (!this.queue.length) return;
    if (!useGame.getState().settings.voiceEnabled) return this.stop();
    const current = this.queue[0];
    const { line: entry, clip } = current;
    const seq = ++this.sequence;
    const text = phrase(entry);
    const finish = () => {
      if (seq !== this.sequence) return;
      ++this.sequence;
      this.speaking = false;
      clearTimeout(this.timer);
      releaseClip(current.clip);
      this.queue.shift();
      this.playNext();
    };
    const silent = () => {
      if (seq !== this.sequence) return;
      if (import.meta.env.DEV) {
        window.dispatchEvent(new CustomEvent("subtitle", { detail: text }));
        this.timer = window.setTimeout(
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
        const line = new SpeechSynthesisUtterance(pronunciation(text));
        line.lang = "ru-RU";
        line.voice = voice;
        line.volume = 0.6;
        line.onerror = silent;
        line.onend = finish;
        this.speaking = true;
        engine.speak(line);
      } catch {
        silent();
      }
    };
    if (!clip) return synth();
    // При зависании загрузки или запуска освобождаем очередь для локального голоса.
    const fallback = () => {
      if (seq !== this.sequence || !current.clip) return;
      clearTimeout(this.timer);
      current.clip = undefined;
      releaseClip(clip);
      synth();
    };
    this.timer = window.setTimeout(fallback, 5000);
    clip.ready.then((loaded) => {
      if (seq !== this.sequence || !current.clip) return;
      if (!loaded) return fallback();
      try {
        clip.sound.once("play", () => {
          if (seq === this.sequence && current.clip) clearTimeout(this.timer);
        });
        clip.sound.once("end", () => {
          if (current.clip) finish();
        });
        clip.sound.once("playerror", fallback);
        if (clip.sound.play() === null) fallback();
      } catch {
        fallback();
      }
    });
  }
}
export const audio = new AudioService();
