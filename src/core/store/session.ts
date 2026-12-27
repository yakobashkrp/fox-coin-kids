import { Capacitor } from "@capacitor/core";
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
  const profile = useGame(s => s.profiles[s.active].id + ":" + s.profiles[s.active].ageMode);
  const until = useGame((s) => s.sleepUntil);
  const enabled = useGame((s) => s.settings.sessionLimitMinutes > 0);
  const [now, setNow] = useState(Date.now);
  useLayoutEffect(() => {
    const game = useGame.getState();
    if (until !== null) {
      let timer = 0;
      let disposed = false;
      function countdown() {
        clearTimeout(timer);
        if (disposed || useGame.getState().sleepUntil !== until) return;
        const time = Date.now();
        setNow(time);
        const left = until! - time;
        if (left <= 0) game.wake();
        else timer = window.setTimeout(countdown, left % 1000 || 1000);
      }
      countdown();
      document.addEventListener("visibilitychange", countdown);
      window.addEventListener("focus", countdown);
      const listener = (async () => {
        if (!Capacitor.isNativePlatform()) return;
        const { App } = await import("@capacitor/app");
        if (!disposed) return App.addListener("appStateChange", ({ isActive }) => {
          if (isActive) countdown();
        });
      })().catch(() => undefined);
      return () => {
        disposed = true;
        clearTimeout(timer);
        document.removeEventListener("visibilitychange", countdown);
        window.removeEventListener("focus", countdown);
        void listener.then(handle => handle?.remove()).catch(() => {});
      };
    }
    if (parents || !enabled) return;
    let last = performance.now();
    let paused = document.hidden;
    function tick() {
      const state = useGame.getState();
      const child = state.profiles[state.active];
      if (paused || state.sleepUntil !== null || child.id + ":" + child.ageMode !== profile) return;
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
    function visibility() {
      if (document.hidden) tick();
      paused = document.hidden;
      last = performance.now();
    }
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", saveRemainder);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", saveRemainder);
      if (useGame.getState().sleepUntil === null) tick();
    };
  }, [parents, enabled, until, profile]);
  return until === null ? null : formatTime((until - now) / 1000);
}

export function formatTime(seconds: number) {
  const left = Math.max(0, Math.ceil(seconds));
  return [Math.floor(left / 60), left % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
