import { Howl, Howler } from "howler";

// Один бесшумный фрагмент PCM. Safari разрешает запуск в самом обработчике жеста.
const silence = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==";

export function installAudioUnlock() {
  // Иначе первый Howl повторно подписывает document на касания без passive.
  Howler.autoUnlock = false;
  const events = ["pointerdown", "touchstart", "touchend", "click", "keydown"];
  let htmlReady = false;
  let pending = false;
  let prepared: Howl | undefined;
  function prepare() {
    return new Howl({ src: [silence], html5: true, preload: true });
  }
  // Загружаем до жеста, чтобы play() не откладывался до события загрузки.
  try { prepared = prepare(); } catch {}

  function unlock() {
    try {
      if (!Howler.ctx) Howler.volume();
      const context = Howler.ctx;
      if (context && context.state !== "running") {
        void context.resume().then(cleanup, () => {});
      }
      if (htmlReady || pending) return;
      // Возвращаем разблокированный элемент в общий пул Howler для озвучки.
      const clip = prepared ?? prepare();
      prepared = undefined;
      function release() {
        pending = false;
        clip.unload();
      }
      clip.once("playerror", release);
      clip.once("loaderror", release);
      clip.once("end", () => {
        htmlReady = true;
        release();
        cleanup();
      });
      pending = true;
      if (clip.play() === null) release();
    } catch {
      pending = false;
    }
  }

  function cleanup() {
    if (!htmlReady || (Howler.ctx && Howler.ctx.state !== "running")) return;
    for (const event of events) window.removeEventListener(event, unlock, true);
  }
  for (const event of events)
    window.addEventListener(event, unlock, { capture: true, passive: true });
}
