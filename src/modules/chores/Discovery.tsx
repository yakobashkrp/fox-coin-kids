import { useEffect, useRef, useState, type ReactNode } from "react";
import { audio } from "../../core/audio";
import { playSfx } from "../../core/audio/sfx";
import type { Cue } from "../../core/data/script";
import { ItemIcon } from "./Art";
import { shuffle, useTurn } from "./LearningGames";
import "./discovery.css";

export type Props = { senior: boolean; toddler?: boolean; idle: boolean; win: () => void };
export type Round = {
  cue: Exclude<Cue, "shop_count" | "shop_change">;
  prompt?: (solved: boolean, placed: number) => ReactNode;
  choices: { name: string; art: ReactNode }[];
  answer: string | string[];
  jump?: boolean;
};

export function Quiz({ rounds, idle, win }: Props & { rounds: Round[] }) {
  const [index, advance] = useState(0);
  const [placed, setPlaced] = useState(0);
  const [help, showHelp] = useState(false);
  const { busy, pause } = useTurn();
  const target = useRef<HTMLDivElement>(null);
  const round = rounds[index];
  const answers = typeof round.answer === "string" ? [round.answer] : round.answer;
  const [orders] = useState(() => rounds.map(r => shuffle(r.choices.map((_, i) => i))));
  useEffect(() => {
    if (round.cue === "count_many") audio.enqueue({ key: round.cue });
    else audio.speak(round.cue);
  }, [round.cue]);

  function choose(button: HTMLButtonElement, correct: boolean) {
    if (busy) return;
    if (!correct) {
      showHelp(true);
      playSfx("wrong");
      return;
    }
    showHelp(false);
    playSfx("success");
    if (placed + 1 < answers.length) {
      setPlaced(placed + 1);
      return;
    }
    if (round.jump && target.current) {
      const from = button.getBoundingClientRect();
      const to = target.current.getBoundingClientRect();
      const x = to.left + to.width / 2 - from.left - from.width / 2;
      const y = to.top + to.height / 2 - from.top - from.height / 2;
      button.firstElementChild?.animate?.([
        { transform: "translate(0,0)" },
        { transform: `translate(${x/2}px,${y-18}px) rotate(12deg)` },
        { transform: `translate(${x}px,${y}px)`, opacity: 0 },
      ], { duration: 420 });
    }
    const last = index === rounds.length - 1;
    pause(last ? win : () => { setPlaced(0); advance(index + 1); }, 550, last);
  }

  return <section className="lesson discovery" aria-label={`Раунд ${index + 1} из ${rounds.length}`}>
    <div className="lesson-progress" aria-hidden>
      {rounds.map((_, i) => <i key={i} data-filled={i < index || (busy && i === index)} />)}
    </div>
    {round.prompt && <div className="lesson-prompt" ref={target}>{round.prompt(busy, placed + Number(busy))}</div>}
    <div className="lesson-row" key={index}>
      {orders[index].map(i => {
        const { name, art } = round.choices[i];
        const correct = name === answers[placed];
        const done = answers.slice(0, placed).includes(name);
        return <button key={name} aria-label={name} disabled={busy || done}
          className={correct && (idle || help) ? "pulse" : ""}
          data-next={round.cue === "shapes_build" && correct && !busy}
          data-solved={done || (busy && correct)} onClick={e => choose(e.currentTarget, correct)}>
          {art}
        </button>;
      })}
    </div>
  </section>;
}

const paints = {
  Красный: "#ef4145", Синий: "#2768dc", Жёлтый: "#ffdb22", Зелёный: "#29b769",
  Оранжевый: "#ff8427", Фиолетовый: "#9353cf", Белый: "#fff", Розовый: "#fe92bc",
  Голубой: "#71cafb", "Тёмно-синий": "#233881",
};
type Paint = keyof typeof paints;
const mixes: [Paint, Paint, Paint][] = [
  ["Жёлтый", "Синий", "Зелёный"], ["Красный", "Жёлтый", "Оранжевый"],
  ["Красный", "Синий", "Фиолетовый"], ["Красный", "Белый", "Розовый"],
];

function PaintArt({ color, bucket }: { color: Paint; bucket?: boolean }) {
  return <svg viewBox="0 0 100 100" aria-hidden stroke="#704562" strokeWidth="3" fill={paints[color]}>
    {bucket ? <>
      <path d="M16 40Q50 -22 84 40" fill="none" strokeWidth="6"/>
      <path d="M7 32H93L81 88Q50 99 19 88Z"/>
      <rect x="5" y="29" width="90" height="12" rx="5"/>
      <path d="M28 51L33 75" stroke="white" strokeWidth="7" strokeLinecap="round"/>
    </> : <>
      <path d="M50 5C44 22 14 38 14 61A36 34 0 0 0 86 61C86 37 58 24 50 5Z"/>
      <path d="M30 54Q25 67 39 77" fill="none" stroke="white" strokeWidth="7" strokeLinecap="round"/>
    </>}
  </svg>;
}

export function Colors(props: Props) {
  const basic: Paint[] = ["Красный", "Синий", "Жёлтый"];
  const extra: Paint[] = ["Оранжевый", "Зелёный", "Фиолетовый"];
  const choices = (colors: Paint[]) => colors.map(name => ({
    name, art: <PaintArt color={name} bucket={!props.senior} />,
  }));
  const rounds: Round[] = (props.toddler ? basic : [...basic, ...extra]).map((answer, i) => ({
    cue: "colors_intro", answer, choices: choices(i < 3 ? basic : extra),
    prompt: () => <PaintArt color={answer} />,
  }));
  if (props.senior) {
    const mixing: Round[] = mixes.map(([a, b, answer], i) => ({
      cue: "mix_intro", answer,
      choices: choices([answer, mixes[(i+1)%4][2], mixes[(i+2)%4][2]]),
      prompt: solved => solved ? <PaintArt color={answer} /> : <>
        <PaintArt color={a} /><b>+</b><PaintArt color={b} />
      </>,
    }));
    mixing.push({ cue: "shade_intro", answer: "Голубой", choices: choices(["Синий", "Голубой", "Тёмно-синий"]),
      prompt: () => <PaintArt color="Голубой" /> });
    return <Quiz {...props} rounds={mixing} />;
  }
  return <Quiz {...props} rounds={rounds} />;
}

function Bunch({ count, kind, removed = 0, spaces = count }: {
  count: number; kind: "apple" | "berry" | "carrot"; removed?: number; spaces?: number;
}) {
  return <span className="bunch" style={{ gridTemplateColumns: `repeat(${Math.min(spaces, 5)}, 1fr)` }}>
    {Array.from({ length: spaces }, (_, i) =>
      <i key={i} data-empty={i >= count} data-crossed={i >= count - removed && i < count}>
        {i < count && <ItemIcon id={kind} />}
      </i>)}
  </span>;
}

function Berries(props: Props) {
  const [picked, pick] = useState<number[]>([]);
  const { busy, pause } = useTurn();
  useEffect(() => audio.speak("count_intro"), []);
  if (picked.length === 3) {
    const choices = [1, 3].map(n => ({ name: n === 1 ? "Одна" : "Много", art: <Bunch count={n} kind="berry" /> }));
    return <Quiz {...props} rounds={[
      { cue: "count_many", choices, answer: "Много", prompt: () => <Bunch count={3} kind="berry" /> },
      { cue: "count_one", choices, answer: "Одна", prompt: () => <Bunch count={1} kind="berry" /> },
    ]} />;
  }
  return <section className="lesson discovery">
    <div className="lesson-prompt"><Bunch count={picked.length} spaces={3} kind="berry" /></div>
    <div className="lesson-row">
      {[1,2,3].map(n => <button key={n} aria-label={`Ягодка ${n}`} disabled={busy || picked.includes(n)}
        className={props.idle && !picked.includes(n) ? "pulse" : ""}
        style={{ visibility: picked.includes(n) ? "hidden" : "visible" }}
        onClick={() => {
          if (!picked.length) audio.stop();
          audio.enqueue({ key: "shop_count", value: picked.length + 1 });
          pause(() => pick([...picked, n]), 450);
        }}><ItemIcon id="berry" /></button>)}
    </div>
  </section>;
}

function numbers(answer: number) {
  return [answer - 1, answer, answer + 1].map(n => ({ name: String(n), art: <b>{n}</b> }));
}
export function Counting(props: Props) {
  const [offset] = useState(() => Math.floor(Math.random() * 3));
  if (props.toddler) return <Berries {...props} />;
  const amounts = props.senior ? [3 + offset, 5 + offset, 7 - offset] : [3 + offset, offset ? 6 : 5, 7];
  const [a, b, c] = amounts;
  const rounds: Round[] = props.senior ? [
    { cue: "count_add", answer: String(a+2), choices: numbers(a+2),
      prompt: () => <><Bunch count={a} kind="apple" /><b>+</b><Bunch count={2} kind="apple" /></> },
    { cue: "count_sub", answer: String(b-2), choices: numbers(b-2),
      prompt: () => <Bunch count={b} removed={2} kind="apple" /> },
    { cue: "count_ten", answer: String(10-c), choices: numbers(10-c),
      prompt: solved => <Bunch count={solved ? 10 : c} spaces={10} kind="apple" /> },
  ] : amounts.map(n => ({
    cue: "count_number", answer: String(n), choices: numbers(n),
    prompt: () => <Bunch count={n} kind="carrot" />,
  }));
  return <Quiz {...props} rounds={rounds} />;
}

const figures = {
  Круг: <circle cx="50" cy="50" r="43"/>,
  Квадрат: <rect x="8" y="8" width="84" height="84" rx="4"/>,
  Треугольник: <path d="M50 5L96 92H4Z"/>,
  Овал: <ellipse cx="50" cy="50" rx="46" ry="30"/>,
  Ромб: <path d="M50 4L86 50L50 96L14 50Z"/>,
  Звезда: <path d="M50 4L64 35L97 39L73 62L79 95L50 79L21 95L27 62L3 39L36 35Z"/>,
};
type Shape = keyof typeof figures;
function Figure({ shape, shadow }: { shape: Shape; shadow?: boolean }) {
  return <svg viewBox="0 0 100 100" aria-hidden fill={shadow ? "#ab7959" : "#33c2b0"}
    stroke={shadow ? "#ffeecb" : "#167a86"} strokeWidth="5" strokeLinejoin="round">{figures[shape]}</svg>;
}
const parts: [Shape, number, number, number, string][] = [
  ["Квадрат", 30, 76, 102, "#ffb73e"], ["Треугольник", 31, -5, 100, "#ef5960"],
  ["Круг", 48, 103, 30, "#68dbef"], ["Овал", 82, 103, 34, "#80513a"],
  ["Звезда", 132, 12, 44, "#ffd732"],
];
function House({ step }: { step: number }) {
  return <svg viewBox="0 0 180 180" aria-hidden>
    {parts.map(([shape,x,y,size,color],i) => <svg key={i} x={x} y={y} width={size} height={size}
      className={i === step ? "active-part" : undefined}
      viewBox="0 0 100 100" fill={i < step ? color : i === step ? "#edffffe6" : "#ffe9bc"}
      stroke={i === step ? "#5320ae" : "#874a34"} strokeWidth="4" strokeLinejoin="round">
      {figures[shape]}
    </svg>)}
  </svg>;
}
const objects = {
  Круг: <g stroke="#364e66" strokeWidth="8" fill="none"><circle cx="50" cy="50" r="42" strokeWidth="15"/><path d="M12 50H88M50 12V88M23 23L77 77M23 77L77 23"/></g>,
  Треугольник: <g><path fill="#fff5cb" d="M24 60H76V94H24Z"/><path fill="#f25a45" d="M50 4L98 65H2Z"/></g>,
  Квадрат: <g stroke="#8c5733" strokeWidth="8"><rect x="9" y="9" width="82" height="82" fill="#8be4fa"/><path d="M50 9V91M9 50H91"/></g>,
};
export function Shapes(props: Props) {
  const basic: Shape[] = ["Круг", "Квадрат", "Треугольник"];
  const advanced: Shape[] = ["Овал", "Ромб", "Звезда"];
  const choices = (shapes: Shape[]) => shapes.map(name => ({ name, art: <Figure shape={name} /> }));
  const rounds: Round[] = (props.toddler ? basic : [...basic, ...advanced]).map((answer, i) => ({
    cue: "shapes_intro", answer, jump: true, choices: choices(i < 3 ? basic : advanced),
    prompt: solved => <Figure shape={answer} shadow={!solved} />,
  }));
  if (props.senior) return <Quiz {...props} rounds={parts.map(([answer], i) => ({
    cue: "shapes_build", answer, choices: choices([answer, parts[(i+1)%5][0], parts[(i+2)%5][0]]),
    prompt: solved => <><House step={5}/><House step={i + Number(solved)} /></>,
  }))} />;
  if (!props.toddler) for (const answer of Object.keys(objects) as (keyof typeof objects)[]) {
    rounds.push({ cue: "shapes_object", answer, choices: choices(basic),
      prompt: () => <svg viewBox="0 0 100 100" aria-hidden>{objects[answer]}</svg> });
  }
  return <Quiz {...props} rounds={rounds} />;
}

export function LessonIcon({ game }: { game: "colors" | "counting" | "shapes" }) {
  return <svg viewBox="0 0 160 140" aria-hidden>
    {[0,1,2].map(i => <svg key={i} x={[2,82,42][i]} y={[2,2,62][i]} width="76" height="76">
      {game === "colors" ? <PaintArt color={(["Красный", "Синий", "Жёлтый"] as const)[i]} />
        : game === "counting" ? <ItemIcon id="berry" />
        : <Figure shape={(["Круг", "Квадрат", "Треугольник"] as const)[i]} />}
    </svg>)}
  </svg>;
}
