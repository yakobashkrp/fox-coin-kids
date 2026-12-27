import { Howl, Howler } from "howler";
import { variants, phrase, voiceFile, type Cue, type Line } from "../data/script";
import { useGame } from "../store";
declare const __AUDIO_FILES__: string[];

// Готовим очередь заранее, не удерживая все декодированные записи в памяти.
function preload(line: Line) {
  const file = voiceFile(line);
  if (!__AUDIO_FILES__.includes(file) || !Howler.codecs("mp3")) return;
  try {
    const sound = new Howl({ src: ["/audio/voice/" + file], preload: true });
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

export class AudioService {
  private sequence = 0;
  private queue: { line: Line; clip: ReturnType<typeof preload> }[] = [];
  private captionTimer = 0;
  private speaking = false;

  get busy() {
    return this.queue.length > 0;
  }
  stop() {
    ++this.sequence;
    for (const { clip } of this.queue) clip?.sound.off().unload();
    this.queue = [];
    clearTimeout(this.captionTimer);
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
    if (!("value" in line) && Object.hasOwn(variants, line.key)) {
      const options = variants[line.key as keyof typeof variants];
      line = { key: options[Math.floor(Math.random() * options.length)] };
    }
    this.queue.push({ line, clip: preload(line) });
    if (this.queue.length === 1) this.playNext();
  }
  private playNext() {
    if (!this.queue.length) return;
    if (!useGame.getState().settings.voiceEnabled) return this.stop();
    const { line: entry, clip } = this.queue[0];
    const seq = ++this.sequence;
    const text = phrase(entry);
    const finish = () => {
      if (seq !== this.sequence) return;
      ++this.sequence;
      this.speaking = false;
      clip?.sound.off().unload();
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
    clip.ready.then((loaded) => {
      if (seq !== this.sequence) return;
      if (!loaded) return synth();
      // Запрет воспроизведения браузером не повод включать другой голос.
      try {
        clip.sound.once("end", finish).once("playerror", silent);
        clip.sound.play();
      } catch {
        silent();
      }
    });
  }
}
export const audio = new AudioService();
