import { Capacitor } from "@capacitor/core";
import { gameVersion } from "../../core/ota/config";
import { applyUpdate, checkUpdates, useUpdate } from "../../core/ota/updater";

export function UpdateRow() {
  const { busy, message, pendingId } = useUpdate();
  return (
    <div className="flex flex-wrap items-center gap-3 px-4 pb-4">
      <span>Версия игры {gameVersion}</span>
      {Capacitor.isNativePlatform() && (
        <button
          disabled={busy}
          onClick={pendingId ? applyUpdate : checkUpdates}
        >
          {pendingId ? "Применить сейчас" : "Проверить обновления"}
        </button>
      )}
      <span role="status">{message}</span>
    </div>
  );
}
