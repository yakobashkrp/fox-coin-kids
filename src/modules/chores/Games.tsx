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
import { ItemIcon, Bin, names, type Item as BoardItem } from "./Art";
import { accepts, cafeDeck, shiftLength, type Dish, foodNames, type Food, type Order } from "./cafe";
import { DishArt, FoodIcon } from "./CafeArt";
import "./counter.css";
import { shuffle } from "./LearningGames";
import { playSfx } from "../../core/audio/sfx";

type Item = BoardItem | Food;
type Props = { toddler?: boolean; senior: boolean; idle: boolean; win: () => void };
const targets = {
  apple: "Корзина для фруктов",
  carrot: "Корзина для овощей",
  car: "Коробка для транспорта",
  ball: "Коробка для мячей и мишек",
  book: "Коробка для книг",
  plate: "Тарелка",
};
type Goal = keyof typeof targets;
const categories = {
  apple: ["apple", "pear"],
  carrot: ["carrot", "pumpkin"],
  car: ["car", "train"],
  ball: ["bear", "ball"],
  book: ["book"],
} satisfies Record<Exclude<Goal, "plate">, Item[]>;
export function HarvestGame(props: Props) {
  const items: Item[] = props.toddler ? ["apple", "carrot", "pumpkin", "pear"]
    : ["apple", "pumpkin", "carrot", "pear", "carrot", "apple"];
  return <Board {...props} goals={["apple", "carrot"]} items={items} />;
}
export function TidyGame(props: Props) {
  const items: Item[] = props.toddler ? ["bear", "train", "ball", "car"]
    : ["book", "bear", "car", "train", "ball", "book"];
  return <Board {...props} goals={props.toddler ? ["ball", "car"] : ["ball", "book", "car"]} items={items} />;
}
export function KitchenGame(props: Props) {
  const count = shiftLength(props);
  const [served, setServed] = useState<Dish[]>([]);
  const [order, setOrder] = useState(() => cafeDeck.peek(count + 1));
  useEffect(() => { cafeDeck.commit(order); }, [order]);
  function serve() {
    const dishes = [...served, order.dish];
    if (dishes.length === count) return props.win();
    setServed(dishes);
    setOrder(cafeDeck.peek(count + 1, dishes));
  }
  return <Board key={served.length} {...props} win={serve} order={order}
    shift={{ count, index: served.length }} goals={["plate"]} items={order.options} />;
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
      aria-label={item in foodNames ? foodNames[item as Food] : names[item as BoardItem]}
      aria-pressed={selected}
      disabled={disabled}
      className={item in foodNames ? "piece focus:outline-none focus-visible:outline-4" : "piece"}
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
        {item in foodNames ? <FoodIcon id={item as Food}/> : <ItemIcon id={item as BoardItem}/>}
      </span>
    </button>
  );
}
function Target({
  order,
  goal,
  choose,
  contents,
  pulse,
}: {
  goal: Goal;
  order?: Order;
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
          order && <DishArt dish={order.dish} layers={contents as Food[]} complete={contents.length === order.recipe.length}/>
        ) : (
          <Bin kind={goal} hints={categories[goal]} contents={contents as BoardItem[]} />
        )}
      </span>
    </button>
  );
}
function Board({
  shift,
  order,
  items: initialItems,
  goals,
  idle,
  win,
}: Props & { items: Item[]; goals: Goal[]; order?: Order; shift?: { count: number; index: number } }) {
  const [items] = useState(() => shuffle(initialItems));
  const [done, setDone] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  useDeferSleep(busy);
  const lock = useRef(false);
  const board = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const recipe = order?.recipe;
  const cooking = !!recipe;
  const goalFor = (item: Item) => goals.find(goal =>
    goal === "plate" || categories[goal].some(kind => kind === item));
  const [help, setHelp] = useState(false);
  const next = items.findIndex(
    (item, i) =>
      !done.includes(i) && (!cooking || accepts(recipe, done.length, item as Food)),
  );
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { distance: 8 } }),
  );
  function retry(id: number) {
    setHelp(true);
    playSfx("wrong");
    audio.speak("retry");
    // Вращение не мешает возврату перетащенного предмета через transform.
    board.current
      ?.querySelector(`[data-piece="${id}"]`)
      ?.animate?.(
        { rotate: ["0deg", "-7deg", "6deg", "-3deg", "0deg"] },
        { duration: 370, easing: "ease-in-out" },
      );
    if (cooking)
      board.current
        ?.querySelector(".recipe .current")
        ?.animate?.(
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
    if (cooking) return move(id, "plate");
    setSelected(id);
    playSfx("pickup");
  }
  function move(id: number, drop: string) {
    if (lock.current || done.includes(id) || !board.current) return;
    const goal = goalFor(items[id]);
    if ((cooking && id !== next) || drop !== goal) return retry(id);
    setHelp(false);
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
    piece.animate?.(
      [
        { transform },
        { transform: `translate(${dx}px,${dy}px) scale(.35)`, opacity: 0 },
      ],
      { duration: 340, easing: "ease-in", fill: "forwards" },
    );
    timer.current = window.setTimeout(() => {
      setSelected(null);
      setDone([...done, id]);
      if (done.length + 1 === (recipe?.length ?? items.length)) {
        if (shift && shift.index + 1 < shift.count) timer.current = window.setTimeout(win, 800);
        else win();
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
      <div className={order ? "board cafe" : "board"} ref={board}>
        {cooking && (
          <div className="recipe">
            {shift && shift.count > 1 && <div className="shift-stars"
              aria-label={`Заказ ${shift.index + 1} из ${shift.count}`}>
              {Array.from({ length: shift.count }, (_, i) =>
                <svg key={i} viewBox="0 0 32 32" aria-hidden
                  fill={i < shift.index + Number(done.length === recipe.length) ? "#ffc32b" : "#fff8db"}>
                  <path stroke="#874423" strokeWidth="2" strokeLinejoin="round"
                    d="M16 2 20 11 30 12 23 19 25 29 16 24 7 29 9 19 2 12 12 11Z"/>
                </svg>)}
            </div>}
            {recipe.map((item, i) => (
              <span
                key={item}
                aria-label={`Шаг ${i + 1}. ${foodNames[item]}`}
                data-food={foodNames[item]}
                className={
                  i === done.length ? "current" : i < done.length ? "made" : ""
                }
              >
                <FoodIcon id={item} />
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
                pulse={(idle || help) && selected === null && i === next}
                choose={() => choose(i)}
              />
            ),
          )}
        </div>
        <div className="destinations">
          {goals.map((goal) => (
            <Target
              order={order}
              key={goal}
              goal={goal}
              choose={() => selected !== null && move(selected, goal)}
              pulse={
                (idle || help) && next >= 0 && goal === goalFor(items[selected ?? next])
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
