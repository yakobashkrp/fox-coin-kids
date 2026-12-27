import { useDraggable } from "@dnd-kit/core";
import { Coin } from "./Coin";
import type { CoinDenomination } from "../../core/data/types";
import type { coinStacks } from "../../core/economy";
import "./money.css";

type Stack = ReturnType<typeof coinStacks>[number];
type Position = Pick<DOMRect, "left" | "top">;
export type Move = (
  value: CoinDenomination,
  fromTray: boolean,
  start: Position,
) => void;

export function CoinStack({ value, count }: Stack) {
  return (
    <>
      {count > 2 && (
        <i className="stack-bottom">
          <Coin value={value} />
        </i>
      )}
      {count > 1 && (
        <i className="stack-middle">
          <Coin value={value} />
        </i>
      )}
      <Coin value={value} />
    </>
  );
}

export function Money({
  stack,
  index,
  inTray,
  pulse,
  disabled,
  move,
}: {
  stack: Stack;
  index: number;
  inTray: boolean;
  pulse: boolean;
  disabled: boolean;
  move: Move;
}) {
  const { value } = stack;
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: (inTray ? "tray" : "counter") + index,
      data: { value },
      disabled: disabled || !inTray,
    });
  return (
    <button
      ref={setNodeRef}
      {...(inTray ? attributes : {})}
      {...listeners}
      className="money focus:outline-none focus-visible:outline-4"
      data-draggable={inTray}
      data-value={value}
      aria-label={`${inTray ? "Положить" : "Вернуть"} монету ${value}`}
      disabled={disabled}
      style={{
        transform: transform
          ? `translate3d(${transform.x}px,${transform.y}px,0)`
          : undefined,
        transition: isDragging ? "none" : "transform .3s ease-out",
        zIndex: isDragging ? 5 : 1,
      }}
      onClick={(e) =>
        move(value, inTray, e.currentTarget.getBoundingClientRect())
      }
    >
      <span className={pulse ? "pulse" : ""}>
        <CoinStack {...stack} />
      </span>
    </button>
  );
}
