import {
  DndContext,
  PointerSensor,
  TouchSensor,
  pointerWithin,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
} from "@dnd-kit/core";
import { useRef, useState, useEffect } from "react";
import { ItemIcon, Bin, Pie, names, type Item } from "./Art";
import { playSfx } from "../../core/audio/sfx";

type Props = { senior: boolean; idle: boolean; win: () => void };
type Goal = Item | "plate";
export const recipe: Item[] = ["base", "jam", "berry"];
export function HarvestGame(props: Props) {
  return (
    <Board
      {...props}
      items={
        props.senior
          ? ["apple", "carrot", "carrot", "apple", "carrot", "apple"]
          : ["carrot", "apple", "apple", "carrot"]
      }
      goals={["apple", "carrot"]}
    />
  );
}
export function TidyGame(props: Props) {
  return (
    <Board
      {...props}
      items={
        props.senior
          ? ["book", "bear", "ball", "book", "book", "bear"]
          : ["bear", "ball", "ball", "bear"]
      }
      goals={props.senior ? ["ball", "book"] : ["ball"]}
    />
  );
}
export function KitchenGame(props: Props) {
  return (
    <Board
      {...props}
      items={props.senior ? ["berry", "base", "jam"] : ["base", "jam", "berry"]}
      goals={["plate"]}
    />
  );
}
function goalFor(item: Item): Goal {
  if (recipe.includes(item)) return "plate";
  return item === "bear" ? "ball" : item;
}
function Piece({
  id,
  item,
  pulse,
  choose,
  disabled,
}: {
  id: number;
  item: Item;
  pulse: boolean;
  choose: () => void;
  disabled: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id, disabled });
  return (
    <button
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      aria-label={names[item]}
      disabled={disabled}
      className="piece"
      data-piece={id}
      onClick={choose}
      style={{
        transform: transform
          ? `translate3d(${transform.x}px,${transform.y}px,0)`
          : undefined,
        zIndex: isDragging ? 5 : 1,
        transition: isDragging ? "none" : "transform .32s ease-out",
      }}
    >
      <span className={pulse ? "pulse" : ""}>
        <ItemIcon id={item} />
      </span>
    </button>
  );
}
function Target({
  goal,
  sharedToys,
  contents,
  pulse,
}: {
  goal: Goal;
  sharedToys: boolean;
  contents: Item[];
  pulse: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: goal });
  return (
    <div
      ref={setNodeRef}
      data-goal={goal}
      className="destination"
      style={{ scale: isOver ? "1.06" : "1" }}
    >
      <div className={pulse ? "pulse" : ""}>
        {goal === "plate" ? (
          <Pie step={contents.length} />
        ) : (
          <Bin kind={sharedToys ? "toys" : goal} contents={contents} />
        )}
      </div>
    </div>
  );
}
function Board({
  items,
  goals,
  idle,
  win,
}: Props & { items: Item[]; goals: Goal[] }) {
  const [done, setDone] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const board = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const cooking = goals[0] === "plate";
  const next = items.findIndex(
    (item, i) =>
      !done.includes(i) && (!cooking || item === recipe[done.length]),
  );
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { distance: 8 } }),
  );
  function move(id: number, drop?: string) {
    if (lock.current || done.includes(id) || !board.current) return;
    const piece = board.current.querySelector<HTMLElement>(
      `[data-piece="${id}"]`,
    )!;
    const goal = goalFor(items[id]);
    if ((cooking && id !== next) || (drop !== undefined && drop !== goal)) {
      playSfx("wrong");
      if (drop === undefined)
        piece.animate(
          [{ translate: "0" }, { translate: "0 -8px" }, { translate: "0" }],
          { duration: 350 },
        );
      return;
    }
    lock.current = true;
    if (drop === undefined) playSfx("tap");
    setBusy(true);
    const dest = board.current
      .querySelector<HTMLElement>(`[data-goal="${goal}"]`)!
      .getBoundingClientRect();
    const start = piece.getBoundingClientRect();
    // При отпускании указателя прямоугольник уже смещён на величину перетаскивания.
    const offset = new DOMMatrix(
      getComputedStyle(piece).transform === "none"
        ? undefined
        : getComputedStyle(piece).transform,
    );
    const dx = offset.e + dest.x + dest.width / 2 - start.x - start.width / 2;
    const dy = offset.f + dest.y + dest.height / 2 - start.y - start.height / 2;
    piece.style.zIndex = "6";
    piece.animate(
      [
        { transform: getComputedStyle(piece).transform },
        { transform: `translate(${dx}px,${dy}px) scale(.35)`, opacity: 0 },
      ],
      { duration: 340, easing: "ease-in", fill: "forwards" },
    );
    timer.current = window.setTimeout(() => {
      setDone([...done, id]);
      if (done.length + 1 === items.length) {
        win();
        return;
      }
      lock.current = false;
      playSfx("drop");
      setBusy(false);
    }, 350);
  }
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={() => playSfx("pickup")}
      onDragEnd={({ active, over }) =>
        move(Number(active.id), String(over?.id))
      }
    >
      <div className="board" ref={board}>
        {cooking && (
          <div className="recipe">
            {recipe.map((item, i) => (
              <span
                key={item}
                className={
                  i === done.length ? "current" : i < done.length ? "made" : ""
                }
              >
                <ItemIcon id={item} />
              </span>
            ))}
          </div>
        )}
        <div className="pieces" data-count={items.length}>
          {items.map((item, i) =>
            done.includes(i) ? (
              <div key={i} className="empty" />
            ) : (
              <Piece
                key={i}
                id={i}
                item={item}
                disabled={busy}
                pulse={idle && i === next}
                choose={() => move(i)}
              />
            ),
          )}
        </div>
        <div className="destinations">
          {goals.map((goal) => (
            <Target
              key={goal}
              goal={goal}
              sharedToys={goal === "ball" && goals.length === 1}
              pulse={idle && next >= 0 && goal === goalFor(items[next])}
              contents={done
                .map((i) => items[i])
                .filter((item) => goalFor(item) === goal)}
            />
          ))}
        </div>
      </div>
    </DndContext>
  );
}
