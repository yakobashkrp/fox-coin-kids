import { useEffect, useRef, useState } from "react";
import { Fir, Toy } from "../../components/ui/Fir";
import { Icon } from "../../components/ui/Icon";
import { ItemIcon } from "../../components/ui/ItemIcon";
import { Mascot } from "../../components/mascot/Mascot";
import { audio } from "../../core/audio";
import { playSfx } from "../../core/audio/sfx";
import { itemNames } from "../../core/data/catalog";
import type { Task } from "../../core/economy";
import { everydayChoices, toddlerRound } from "../../core/economy/learning";
import { useGame } from "../../core/store";
import { Bin, ItemIcon as Piece, names, Pizza } from "./Art";
import { Register } from "./FinanceArt";
import { BalanceArt, MemoryGame, useTurn } from "./LearningGames";

type Props = { idle: boolean; win: () => void };
const pieces = {
  harvest: ["apple", "pear", "grape"],
  tidy: ["ball", "bear", "car"],
  kitchen: ["tomato", "cheese", "mushroom"],
  tree: ["red", "blue", "bow"],
} as const;
const toyNames = { red: "Красный шар", blue: "Синий шар", bow: "Бантик" };

export function ToddlerGame({ task, ...props }: Props & { task: Task }) {
  switch (task) {
    case "memory": return <MemoryGame {...props} senior={false} toddler />;
    case "harvest": case "tidy": case "kitchen": case "tree":
      return <Collect {...props} task={task} />;
    default: return <Choose {...props} task={task} />;
  }
}

function Collect({ task, idle, win }: Props & { task: keyof typeof pieces }) {
  const [placed, setPlaced] = useState<number[]>([]);
  const { busy, pause } = useTurn();
  const target = useRef<HTMLDivElement>(null);
  const once = task === "harvest" || task === "tidy";
  const next = once ? pieces[task].findIndex((_, i) => !placed.includes(i)) : 0;

  function place(index: number, button: HTMLButtonElement) {
    if (busy || (once && placed.includes(index))) return;
    const from = button.getBoundingClientRect();
    const to = target.current!.getBoundingClientRect();
    const dx = to.left + to.width / 2 - from.left - from.width / 2;
    const dy = to.top + to.height / 2 - from.top - from.height / 2;
    button.firstElementChild?.animate?.([
      { transform: "translate(0,0)" },
      { transform: `translate(${dx / 2}px,${dy / 2 - 40}px) rotate(14deg)` },
      { transform: `translate(${dx}px,${dy}px) scale(.4)`, opacity: 0 },
    ], { duration: 450, easing: "ease-in-out" });
    playSfx("pickup");
    const last = placed.length === 2;
    pause(() => {
      setPlaced([...placed, index]);
      if (task === "tree") useGame.getState().decorateTree(pieces.tree[index]);
      if (last) win();
      else playSfx("success");
    }, 450, last);
  }

  return <section className="lesson little-collect">
    <div className="little-target" ref={target} aria-hidden>
      {task === "tree" ? <Fir decorations={placed.length === 3 ? ["star"] : []}>
        {placed.map((index, row) => <Toy key={row} kind={pieces.tree[index]}
          x={[150, 110, 190][row]} y={107 + row * 62} size={66} />)}
      </Fir> : task === "kitchen"
        ? <Pizza toppings={placed.map(i => pieces.kitchen[i])} />
        : <Bin kind={task === "tidy" ? "toys" : "apple"} contents={placed.map(i => pieces[task][i])} />}
    </div>
    <div className="little-pieces">
      {pieces[task].map((id, i) => {
        const taken = once && placed.includes(i);
        const toy = id === "red" || id === "blue" || id === "bow";
        return <button key={id} disabled={busy || taken} data-taken={taken}
          aria-label={toy ? toyNames[id] : names[id]}
          className={idle && next === i ? "pulse" : ""}
          onClick={e => place(i, e.currentTarget)}>
          {toy ? <svg viewBox="0 0 100 100" aria-hidden><Toy kind={id} x={50} y={50} size={90}/></svg>
            : <Piece id={id}/>}
        </button>;
      })}
    </div>
  </section>;
}

function Coins({ count }: { count: number }) {
  return <span className="little-coins" aria-hidden>
    {Array.from({ length: count }, (_, i) => <Icon key={i} id="coin" />)}
  </span>;
}

function Choose({ task, idle, win }: Props & { task: Exclude<Task, keyof typeof pieces | "memory"> }) {
  const [round, advance] = useState(0);
  const [variant] = useState(() => Math.floor(Math.random() * 2));
  const [help, setHelp] = useState(false);
  const child = useGame(s => s.profiles[s.active]);
  const { busy, pause } = useTurn();
  const question = everydayChoices[round];
  const cue = task === "packing" ? question.cue : `toddler_${task}` as const;
  useEffect(() => { audio.speak(cue); }, [cue, round]);
  const problem = task === "packing" ? {
    options: (variant + round) % 2 ? [question.other, question.answer] : [question.answer, question.other],
    answer: question.answer,
  } : toddlerRound(task, round, variant);

  function choose(correct: boolean) {
    if (busy) return;
    if (!correct) {
      setHelp(true);
      audio.speak("toddler_retry");
      return;
    }
    playSfx("success");
    setHelp(false);
    pause(round === 2 ? win : () => advance(round + 1), 550, round === 2);
  }

  return <section className="lesson little-quiz" aria-label={`Раунд ${round + 1} из 3`}>
    {task !== "balance" && <div className="little-prompt" aria-hidden>
      {task === "cashier" ? <Register/> : task === "exchange" ? <Coins count={Number(problem.answer)}/>
        : <Mascot avatarId={child.avatarId} equipped={child.equipped} mood={help || busy ? "happy" : "neutral"} />}
    </div>}
    <div className="little-options" data-scale={task === "balance"}>
      {task === "balance" && <BalanceArt left={Number(problem.options[0])} right={Number(problem.options[1])}/>}
      {problem.options.map((option, i) => {
        const correct = option === problem.answer;
        return <button key={i} disabled={busy} data-success={busy && correct}
          className={correct && (help || idle) ? "pulse" : ""}
          aria-label={typeof option === "string" ? itemNames[option]
            : task === "balance" ? (i ? "Правая чаша" : "Левая чаша") : `Монеток: ${option}`}
          onClick={() => choose(correct)}>
          {typeof option === "string" ? <ItemIcon id={option}/> : task !== "balance" && <Coins count={option}/>}
        </button>;
      })}
    </div>
  </section>;
}
