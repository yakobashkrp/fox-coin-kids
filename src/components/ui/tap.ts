// WebView иногда пропускает click после отпускания пальца. Даём штатному
// клику приоритет и восстанавливаем только короткий тап по той же кнопке.
export function installTapFallback(root: HTMLElement) {
  let start: PointerEvent | undefined;
  let timer = 0;
  const options = { capture: true, passive: true };
  function reset() {
    start = undefined;
    clearTimeout(timer);
  }
  function moved(event: PointerEvent) {
    return !start || event.pointerId !== start.pointerId ||
      Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY) > 8;
  }
  root.addEventListener("pointerdown", event => {
    reset();
    if (event.pointerType === "touch" && event.isPrimary) start = event;
  }, options);
  root.addEventListener("pointermove", event => {
    if (start && moved(event)) reset();
  }, options);
  root.addEventListener("pointercancel", reset, options);
  root.addEventListener("contextmenu", reset, options);
  root.addEventListener("click", reset, options);
  root.addEventListener("pointerup", event => {
    const down = start;
    if (!down || moved(event) || event.timeStamp - down.timeStamp > 500) return reset();
    start = undefined;
    const button = down.target instanceof Element && down.target.closest("button");
    if (!button || button.disabled || button.closest("dialog, [inert]")) return;
    const { clientX, clientY } = event;
    timer = window.setTimeout(() => {
      if (root.contains(button) && !button.closest("[inert]") &&
          button.contains(document.elementFromPoint(clientX, clientY))) button.click();
    }, 400);
  }, options);
}
