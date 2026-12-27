import { audio } from "../../core/audio";
import { useDeferSleep } from "../../core/store/session";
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
const targets = {
  mushroom: "Корзина для грибов",
  grape: "Корзина для винограда",
  pear: "Корзина для груш",
  pumpkin: "Корзина для тыкв",
  car: "Коробка для машинок",
  train: "Коробка для паровозов",
  apple: "Корзина для яблок",
  carrot: "Корзина для моркови",
  ball: "Коробка для игрушек",
  book: "Коробка для книг",
  plate: "Тарелка",
};
type Goal = keyof typeof targets;
const harvest = [["apple", "carrot"], ["mushroom", "grape"], ["pear", "pumpkin"]] as const;
const tidy = [["ball", "book"], ["car", "train"]] as const;
const recipes = [
  { intro: "cake_intro", items: ["base", "jam", "berry"] },
  { intro: "salad_intro", items: ["apple", "pear", "grape"] },
  { intro: "pizza_intro", items: ["base", "tomato", "cheese"] },
] as const;

function useSet<T>(sets: readonly T[]) {
  return useState(() => sets[Math.floor(Math.random() * sets.length)])[0];
}

export function HarvestGame(props: Props) {
  const [a, b] = useSet(harvest);
  return <Board {...props} goals={[a, b]}
    items={props.senior ? [a, b, b, a, b, a] : [b, a, a, b]} />;
}
export function TidyGame(props: Props) {
  const [a, b] = useSet(tidy);
  const toys = a === "ball";
  const extra = toys ? "bear" : a;
  const other = toys && !props.senior ? extra : b;
  return <Board {...props} goals={other === "bear" ? [a] : [a, b]}
    items={props.senior ? [b, extra, a, b, b, extra] : [other, a, a, other]} />;
}
export function KitchenGame(props: Props) {
  const { intro, items: [a, b, c] } = useSet(recipes);
  useEffect(() => audio.speak(intro), [intro]);
  const recipe = [a, b, c];
  return <Board {...props} recipe={recipe} goals={["plate"]}
    items={props.senior ? [c, a, b] : recipe} />;
}
function Piece({
  id,
  item,
  pulse,
  selected,
  choose,
  disabled,
}: {
  id: number;
  item: Item;
  pulse: boolean;
  selected: boolean;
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
      aria-pressed={selected}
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
  recipe,
  goal,
  choose,
  contents,
  pulse,
}: {
  goal: Goal;
  recipe?: Item[];
  choose: () => void;
  contents: Item[];
  pulse: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: goal });
  return (
    <button
      ref={setNodeRef}
      aria-label={targets[goal]}
      onClick={choose}
      data-goal={goal}
      className="destination"
      style={{ scale: isOver ? "1.06" : "1" }}
    >
      <span className={pulse ? "pulse" : ""}>
        {goal === "plate" ? (
          <Pie recipe={recipe} step={contents.length} />
        ) : (
          <Bin kind={goal === "ball" ? "toys" : goal} contents={contents} />
        )}
      </span>
    </button>
  );
}
function Board({
  recipe,
  items,
  goals,
  idle,
  win,
}: Props & { items: Item[]; goals: Goal[]; recipe?: Item[] }) {
  const [done, setDone] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  useDeferSleep(busy);
  const lock = useRef(false);
  const board = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const cooking = !!recipe;
  const goalFor = (item: Item) => cooking ? "plate" : item === "bear" ? "ball" : item;
  const next = items.findIndex(
    (item, i) =>
      !done.includes(i) && (!cooking || item === recipe[done.length]),
  );
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { distance: 8 } }),
  );
  function retry(id: number) {
    playSfx("wrong");
    audio.speak("retry");
    // Вращение не мешает возврату перетащенного предмета через transform.
    board.current
      ?.querySelector(`[data-piece="${id}"]`)
      ?.animate(
        { rotate: ["0deg", "-7deg", "6deg", "-3deg", "0deg"] },
        { duration: 370, easing: "ease-in-out" },
      );
    if (cooking)
      board.current
        ?.querySelector(".recipe .current")
        ?.animate(
          { scale: [1, 1.14, 1], opacity: [1, 0.65, 1] },
          { duration: 440, easing: "ease-in-out" },
        );
  }
  function choose(id: number) {
    if (lock.current) return;
    if (selected === id) return setSelected(null);
    if (cooking && id !== next) {
      setSelected(null);
      retry(id);
      return;
    }
    setSelected(id);
    playSfx("pickup");
  }
  function move(id: number, drop: string) {
    if (lock.current || done.includes(id) || !board.current) return;
    const goal = goalFor(items[id]);
    if ((cooking && id !== next) || drop !== goal) return retry(id);
    lock.current = true;
    playSfx("success");
    setBusy(true);
    const piece = board.current.querySelector<HTMLElement>(
      `[data-piece="${id}"]`,
    )!;
    const dest = board.current
      .querySelector<HTMLElement>(`[data-goal="${goal}"]`)!
      .getBoundingClientRect();
    const start = piece.getBoundingClientRect();
    // При отпускании указателя прямоугольник уже смещён на величину перетаскивания.
    const transform = getComputedStyle(piece).transform;
    const offset =
      transform && transform !== "none"
        ? new DOMMatrix(transform)
        : { e: 0, f: 0 };
    const dx = offset.e + dest.x + dest.width / 2 - start.x - start.width / 2;
    const dy = offset.f + dest.y + dest.height / 2 - start.y - start.height / 2;
    piece.style.zIndex = "6";
    piece.animate(
      [
        { transform },
        { transform: `translate(${dx}px,${dy}px) scale(.35)`, opacity: 0 },
      ],
      { duration: 340, easing: "ease-in", fill: "forwards" },
    );
    timer.current = window.setTimeout(() => {
      setSelected(null);
      setDone([...done, id]);
      if (done.length + 1 === items.length) {
        win();
        return;
      }
      lock.current = false;
      setBusy(false);
    }, 400);
  }
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={() => {
        setSelected(null);
        playSfx("pickup");
      }}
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
                selected={selected === i}
                pulse={idle && selected === null && i === next}
                choose={() => choose(i)}
              />
            ),
          )}
        </div>
        <div className="destinations">
          {goals.map((goal) => (
            <Target
              recipe={recipe}
              key={goal}
              goal={goal}
              choose={() => selected !== null && move(selected, goal)}
              pulse={
                idle && next >= 0 && goal === goalFor(items[selected ?? next])
              }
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
