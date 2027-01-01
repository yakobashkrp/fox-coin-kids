import { useEffect, useRef } from "react";
import { Icon } from "../ui/Icon";

export function ParentalGate({
  unlock,
  night = false,
  entry = false,
}: {
  unlock: () => void;
  night?: boolean;
  entry?: boolean;
}) {
  const hold = useRef(0);
  useEffect(() => () => clearTimeout(hold.current), []);
  return (
    <button
      aria-label={
        entry ? "Вход с родителем, удерживать 3 секунды" : night
          ? "Разбудить досрочно, удерживать 3 секунды"
          : "Родительский уголок, удерживать 3 секунды"
      }
      className={
        night
          ? "absolute right-[4%] top-[2%] size-16 p-3 text-white"
          : "hud-button parent-lock focus:outline-none active:rotate-12"
      }
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        clearTimeout(hold.current);
        hold.current = window.setTimeout(unlock, 3000);
      }}
      onPointerUp={() => clearTimeout(hold.current)}
      onPointerCancel={() => clearTimeout(hold.current)}
      onLostPointerCapture={() => clearTimeout(hold.current)}
    >
      <Icon id="lock" />
    </button>
  );
}
