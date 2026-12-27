import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { DndContext, PointerSensor, TouchSensor, pointerWithin, useDraggable, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { ItemIcon, Star } from "../../components/ui/ItemIcon";
import { Coin } from "../../components/ui/Coin";
import { audio } from "../../core/audio";
import { playSfx } from "../../core/audio/sfx";
import { itemNames, priceFor } from "../../core/data/catalog";
import { coinStacks } from "../../core/economy";
import { balanceRound, explanation, matches, memoryCards, needed, packing, type Card, type Supply } from "../../core/economy/learning";
import { useDeferSleep } from "../../core/store/session";
import "./learning.css";

type Props = { senior: boolean; idle: boolean; win: () => void };

export function shuffle<T>(items: readonly T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function useTurn() {
  const timer = useRef(0);
  const [busy, setBusy] = useState(false);
  useDeferSleep(busy);
  useEffect(() => () => clearTimeout(timer.current), []);
  function pause(next: () => void, delay = 550, final = false) {
    if (timer.current) return;
    setBusy(true);
    timer.current = window.setTimeout(() => {
      if (!final) {
        timer.current = 0;
        setBusy(false);
      }
      next();
    }, delay);
  }
  return { busy, pause };
}

function Load({ value, senior }: { value: number; senior: boolean }) {
  if (senior) return <g>
    <circle cy="-47" r="11" fill="none" stroke="#284d68" strokeWidth="7" />
    <path d="M-24 0L-18 -44H18L24 0Z" fill="#37688b" />
    <text y="-9" fontSize="34" fontWeight="bold" textAnchor="middle" fill="white">{value}</text>
  </g>;
  return Array.from({ length: value }, (_, i) => (
    <svg key={i} x={38 * (i % 3 - (i < 3 ? Math.min(value, 3) : value - 3) / 2)}
      y={i < 3 ? -36 : -70} width="38" height="38"><ItemIcon id="food_apple" /></svg>
  ));
}

export function BalanceArt({ senior = false, left = 3, right = 1, added = 0 }) {
  const tilt = added ? 0 : left > right ? 16 : -16;
  return <svg viewBox="0 0 360 174" width="100%" height="100%" aria-hidden>
    <path d="M141 163L180 105 219 163Z" fill="#168e91" stroke="#126973" strokeWidth="8" strokeLinejoin="round"/>
    <motion.line initial={false} x1="72" x2="288" animate={{ y1: 108 + tilt, y2: 108 - tilt }}
      stroke="#783f36" strokeWidth="13" strokeLinecap="round"/>
    <circle cx="180" cy="108" r="11" fill="#ffda53" stroke="#ab6437" strokeWidth="4"/>
    {[left, right].map((value, i) => <motion.g key={i} initial={false}
      animate={{ x: i ? 288 : 72, y: 94 + (i ? -tilt : tilt) }}>
      <path d="M-68 0H68Q62 24 0 24T-68 0" fill={added ? "#6add96" : "#ffbf39"} stroke="#a25e29" strokeWidth="5"/>
      {senior && i && added ? <>
        <g transform="translate(-28)"><Load value={value} senior /></g>
        <g transform="translate(28)"><Load value={added} senior /></g>
      </> : <Load value={value + (i ? added : 0)} senior={senior}/>}
    </motion.g>)}
  </svg>;
}

export function BalanceGame({ senior, idle, win }: Props) {
  const [variant] = useState(() => Math.floor(Math.random() * 12));
  const [round, advance] = useState(0);
  const { busy, pause } = useTurn();
  const problem = balanceRound(senior ? "senior" : "junior", round, variant);
  function pick(value: number) {
    if (busy) return;
    if (value !== problem.missing) {
      playSfx("wrong");
      audio.speak("retry");
      return;
    }
    playSfx("success");
    pause(round === 2 ? win : () => advance(round + 1), 550, round === 2);
  }
  return <section className="lesson" aria-label={`Раунд ${round + 1} из 3`}>
    <div className="balance-art"><BalanceArt {...problem} senior={senior} added={busy ? problem.missing : 0}/></div>
    <div className="lesson-row">
      {problem.options.map(n => <button key={n} disabled={busy} onClick={() => pick(n)}
        className={idle && n === problem.missing ? "pulse" : ""} aria-label={`Добавить ${n}`}>
        <svg viewBox="-62 -72 124 78"><Load value={n} senior={senior}/></svg>
      </button>)}
    </div>
  </section>;
}

export function CardBack() {
  return <svg viewBox="0 0 100 100" aria-hidden width="100%" height="100%">
    <rect x="14" y="9" width="66" height="80" rx="14" fill="#ffd868" stroke="white" strokeWidth="5" transform="rotate(-12 50 50)"/>
    <g transform="rotate(10 50 50)">
      <rect x="25" y="9" width="62" height="82" rx="14" fill="#7151c9" stroke="white" strokeWidth="5"/>
      <g transform="translate(30 24) scale(.52)"><Star /></g>
    </g>
  </svg>;
}

function Face({ card }: { card: Card }) {
  if (card.kind === "money") return <span className="card-money">
    {coinStacks(card.money).map(({ value }, i) => <Coin value={value} key={i} />)}
  </span>;
  return <><ItemIcon id={card.id}/>{card.kind === "price" && <b>{priceFor(card.id, "senior")}</b>}</>;
}

export function MemoryGame({ senior, idle, win, toddler = false }: Props & { toddler?: boolean }) {
  const [help, setHelp] = useState(false);
  const [cards] = useState(() => shuffle(memoryCards(toddler ? "toddler" : senior ? "senior" : "junior")));
  const [opened, open] = useState<number[]>([]);
  const [found, save] = useState<number[]>([]);
  const { busy, pause } = useTurn();
  const hint = cards.findIndex((card, i) => !found.includes(i) && !opened.includes(i) &&
    (!opened.length || matches(cards[opened[0]], card)));
  function flip(i: number) {
    if (busy || opened.includes(i) || found.includes(i)) return;
    const pair = [...opened, i];
    open(pair);
    playSfx("tap");
    if (!opened.length) return;
    const correct = matches(cards[opened[0]], cards[i]);
    pause(() => {
      if (toddler && !correct) {
        open([opened[0]]);
        setHelp(true);
        audio.speak("toddler_retry");
        return;
      }
      setHelp(false);
      open([]);
      playSfx(correct ? "success" : "wrong");
      if (!correct) return;
      save([...found, ...pair]);
      if (found.length + 2 === cards.length) win();
    }, correct ? 550 : 1050);
  }
  return <section className="lesson">
    <div className="memory-grid" data-toddler={toddler} data-senior={senior}>
      {cards.map((card, i) => {
        const up = opened.includes(i) || found.includes(i);
        return <button key={i} aria-label={`Карточка ${i + 1}`} aria-pressed={up}
          className={(idle || help) && hint === i ? "pulse" : ""} disabled={up || busy} onClick={() => flip(i)}>
          <motion.span className="turn-card" animate={{ rotateY: up ? 180 : 0 }} transition={{ duration: .32 }}>
            <span><CardBack /></span>
            <span className="card-face" data-found={found.includes(i)}><Face card={card} /></span>
          </motion.span>
        </button>;
      })}
    </div>
  </section>;
}

export function BasketArt({ need = true }) {
  return <svg viewBox="0 0 120 100" width="100%" height="100%" aria-hidden>
    <path d="M23 50Q60 -28 97 50" fill="none" stroke="#985c40" strokeWidth="10"/>
    <path d="M6 34H114L98 93H22Z" fill={need ? "#39bca0" : "#ffb332"} stroke="#925637" strokeLinejoin="round" strokeWidth="5"/>
    {need ? <path d="M60 85Q16 54 42 45Q52 42 60 52Q71 39 82 47Q100 61 60 85" fill="#f75563" stroke="white" strokeWidth="4"/> :
      <g transform="translate(34 36) scale(.52)"><Star /></g>}
  </svg>;
}

function Basket({ need, pulse, choose, busy }: { need: boolean; pulse: boolean; choose: () => void; busy: boolean }) {
  const { setNodeRef, isOver } = useDroppable({ id: need ? "need" : "want" });
  return <button ref={setNodeRef} aria-label={need ? "Нужно" : "Хочу"} disabled={busy}
    onClick={choose} className={pulse ? "pulse" : ""} data-over={isOver}>
    <BasketArt need={need}/>
  </button>;
}

function SupplyPiece({ id, busy, select, selected }: { id: Supply; busy: boolean; select: () => void; selected: boolean }) {
  const { setNodeRef, listeners, attributes, transform } = useDraggable({ id, disabled: busy });
  return <button ref={setNodeRef} {...attributes} {...listeners} aria-label={itemNames[id]}
    aria-pressed={selected} disabled={busy} onClick={select} className="supply"
    style={{ transform: transform ? `translate(${transform.x}px,${transform.y}px)` : undefined }}>
    <ItemIcon id={id}/>
  </button>;
}

export function PackingGame({ senior, idle, win }: Props) {
  const [items] = useState(() => shuffle<Supply>(senior ? packing.rain : packing.winter));
  const [index, setIndex] = useState(0);
  const [selected, select] = useState(false);
  const { busy, pause } = useTurn();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { distance: 8 } }));
  const id = items[index];
  function choose(need: boolean) {
    if (busy) return;
    if (needed(id) !== need) {
      playSfx("wrong");
      audio.speak(senior ? explanation(id) : "retry");
      return;
    }
    playSfx("drop");
    select(false);
    const final = index === items.length - 1;
    pause(final ? win : () => setIndex(index + 1), 550, final);
  }
  return <DndContext sensors={sensors} collisionDetection={pointerWithin}
    onDragEnd={({ over }) => { if (over) choose(over.id === "need"); }}>
    <section className="lesson packing">
      <svg className="weather" viewBox="0 0 100 100" aria-hidden>
        {senior ? <><path fill="#6196cb" d="M10 50Q-2 25 25 24Q44 -10 72 23Q109 21 92 50Z"/>
          <path stroke="#368aca" strokeWidth="8" strokeLinecap="round" d="M26 64l-8 18M53 64l-8 18M80 64l-8 18"/></> :
          <path stroke="#53a2ca" strokeWidth="7" strokeLinecap="round" d="M50 7V93M14 29L86 71M14 71L86 29M37 14L50 26L63 14M37 86L50 74L63 86"/>}
      </svg>
      <SupplyPiece id={id} busy={busy} selected={selected} select={() => select(true)}/>
      <div className="lesson-row">
        {[true, false].map(need => <Basket key={String(need)} need={need} busy={busy}
          pulse={(idle || selected) && need === needed(id)} choose={() => choose(need)}/>)}
      </div>
    </section>
  </DndContext>;
}
