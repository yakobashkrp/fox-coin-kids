import { useEffect, useRef, useState } from "react";
import { Fir, Snow, Toy } from "../../components/ui/Fir";
import { Icon } from "../../components/ui/Icon";
import { audio } from "../../core/audio";
import { playSfx } from "../../core/audio/sfx";
import { branches, canPlace, prices, remaining, type Ornament } from "../../core/economy/tree";
import { useDeferSleep } from "../../core/store/session";
import { useGame } from "../../core/store";
import "./tree.css";

const names = {
  red: "Красный шар", blue: "Синий шар", bow: "Бантик", lights: "Гирлянда", star: "Звезда",
};
const pairs: [Ornament, Ornament][] = [["red", "star"], ["bow", "blue"], ["blue", "red"]];

export function pattern(row: number, variant: number) {
  const [a, b] = pairs[(row + variant) % pairs.length];
  return variant % 2 ? [b, a, b, a] : [a, b, a, b];
}

function Gap({ x, y, current }: { x: number; y: number; current: boolean }) {
  return <circle cx={x} cy={y} r="21" fill={current ? "#fff5ab" : "#196554"}
    stroke="white" strokeWidth="4" strokeDasharray="7 5" className={current ? "next-toy" : ""} />;
}

export function TreeGame({ senior, idle, win }: { senior: boolean; idle: boolean; win: () => void }) {
  const [variant] = useState(() => Math.floor(Math.random() * 6));
  const [items, setItems] = useState<Ornament[]>([]);
  const [busy, lock] = useState(false);
  const [hint, help] = useState(false);
  const timer = useRef(0);
  const step = items.length;
  const top = step === branches;
  const done = step > branches;
  const choices = (Object.keys(names) as Ornament[]).filter(k => senior || k !== "lights");
  const correct = (kind: Ornament) => senior ? canPlace(items, kind)
    : top ? kind === "star" : kind === pattern(step, variant)[3];
  const suggested = done ? undefined : choices.find(correct);
  useDeferSleep(busy);
  useEffect(() => () => clearTimeout(timer.current), []);

  function place(kind: Ornament) {
    if (timer.current || done) return;
    const valid = correct(kind);
    lock(true);
    help(!valid);
    if (valid) {
      setItems([...items, kind]);
      if (top) {
        win();
        return;
      }
      useGame.getState().decorateTree(kind === "star" ? "branchStar" : kind);
      playSfx("success");
      if (step === branches - 1) audio.speak("tree_top");
    } else {
      playSfx("wrong");
      if (top) audio.speak("tree_top");
      else if (!senior) audio.speak("tree_retry");
      else audio.speak(kind === "star" ? "tree_budget" : "tree_cheaper");
    }
    timer.current = window.setTimeout(() => {
      timer.current = 0;
      lock(false);
    }, 500);
  }

  return (
    <section className="tree-game">
      <div className="tree-board" role="img" aria-label={done ? "Ёлка наряжена" : `Шаг ${step+1} из 4`}>
        <Fir>
          {pairs.map((_, row) => {
            const y = 111 + row * 64;
            const item = items[row];
            if (senior) return <g key={row}>
              {item ? <Toy kind={item} x={150} y={y} size={62} />
                : <Gap x={150} y={y} current={row === step} />}
            </g>;
            return <g key={row} opacity={row > step ? .44 : 1}>
              {pattern(row, variant).slice(0, 3).map((kind, i) =>
                <Toy key={i} kind={kind} x={81+i*46} y={y} size={45} />
              )}
              {item ? <Toy kind={item} x={219} y={y} size={45} />
                : <Gap x={219} y={y} current={step === row} />}
            </g>;
          })}
          {done ? <g className="fir-crown"><Toy kind="star" x={150} y={37} size={80} /></g>
            : <Gap x={150} y={37} current={top} />}
        </Fir>
      </div>
      <div className="toy-shop">
        {senior && <div className="pill" aria-label="Бюджет">
          <div><Icon id="coin" /></div>{remaining(items)}
        </div>}
        <div className="toy-options">
          {choices.map(kind => (
            <button key={kind} aria-label={names[kind]} disabled={busy || done}
              className={`focus:outline-none ${(idle || hint || top) && suggested === kind ? "pulse" : ""}`}
              onClick={() => place(kind)}>
              <svg viewBox="0 0 100 100" aria-hidden><Toy kind={kind} x={50} y={50} size={94} /></svg>
              {senior && <strong><Icon id="coin" />{prices[kind]}</strong>}
            </button>
          ))}
        </div>
      </div>
      {done && <Snow />}
    </section>
  );
}
