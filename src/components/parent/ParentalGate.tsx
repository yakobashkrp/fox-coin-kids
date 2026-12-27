import { useEffect, useRef } from "react";
import { Icon } from "../ui/Icon";

export function ParentalGate({
  unlock,
  night = false,
}: {
  unlock: () => void;
  night?: boolean;
}) {
  const hold = useRef(0);
  useEffect(() => () => clearTimeout(hold.current), []);
  return (
    <button
      aria-label={
        night
          ? "Разбудить досрочно, удерживать 3 секунды"
          : "Родительский уголок, удерживать 3 секунды"
      }
      className={
        night
          ? "absolute right-[4%] top-[2%] size-16 p-3 text-white"
          : "size-16 p-3 text-amber-900/60 active:rotate-12"
      }
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        clearTimeout(hold.current);
        hold.current = window.setTimeout(unlock, 3000);
      }}
      onLostPointerCapture={() => clearTimeout(hold.current)}
    >
      <Icon id="lock" />
    </button>
  );
}
