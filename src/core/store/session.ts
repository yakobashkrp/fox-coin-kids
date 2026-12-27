import { useLayoutEffect, useState } from "react";
import { useGame } from "./index";

let animations = 0;

// Несколько анимаций могут перекрываться при выдаче награды.
export function useDeferSleep(busy: boolean) {
  useLayoutEffect(() => {
    if (!busy) return;
    animations++;
    return () => {
      animations--;
    };
  }, [busy]);
}

export function useSessionClock(parents: boolean) {
  const until = useGame((s) => s.sleepUntil);
  const enabled = useGame((s) => s.settings.sessionLimitMinutes > 0);
  const [now, setNow] = useState(Date.now);
  useLayoutEffect(() => {
    const game = useGame.getState();
    if (until !== null) {
      let timer = 0;
      function countdown() {
        const time = Date.now();
        setNow(time);
        const left = until! - time;
        if (left <= 0) game.wake();
        else timer = window.setTimeout(countdown, left % 1000 || 1000);
      }
      countdown();
      return () => clearTimeout(timer);
    }
    if (parents || !enabled) return;
    let last = performance.now();
    function tick() {
      const current = performance.now();
      game.advanceSession((current - last) / 1000, animations > 0);
      last = current;
    }
    tick();
    const timer = window.setInterval(tick, 1000);
    function saveRemainder() {
      // Перед последней записью учитываем изменения хранилища из другой вкладки.
      void useGame.persist.rehydrate();
      tick();
    }
    window.addEventListener("pagehide", saveRemainder);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pagehide", saveRemainder);
      if (useGame.getState().sleepUntil === null) tick();
    };
  }, [parents, enabled, until]);
  return until === null ? null : formatTime((until - now) / 1000);
}

export function formatTime(seconds: number) {
  const left = Math.max(0, Math.ceil(seconds));
  return [Math.floor(left / 60), left % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
