import { useEffect, useState } from "react";
import { Mascot } from "../../components/mascot/Mascot";
import { audio } from "../../core/audio";
import { playSfx } from "../../core/audio/sfx";
import { useGame } from "../../core/store";
import type { Props } from "./Discovery";
import { useTurn } from "./LearningGames";
import "./clean.css";

const drawings = {
  Губка: <>
    <rect x="8" y="36" width="82" height="46" rx="14" fill="#29b699"/>
    <rect x="8" y="24" width="82" height="43" rx="14" fill="#ffdb43"/>
    <path d="M24 42h1M47 53h1M70 39h1" stroke="#ee9926" strokeWidth="10"/>
    <g fill="#dcffff" stroke="#5bcced"><circle cx="66" cy="23" r="13"/><circle cx="85" cy="9" r="6"/></g>
  </>,
  Веник: <>
    <path d="M79 8L42 59" stroke="#995633" strokeWidth="11"/>
    <path d="M42 41Q23 43 5 67Q23 89 54 96Q68 65 61 54Z" fill="#ffc12d"/>
    <path d="M36 51L63 69" stroke="#d14b49" strokeWidth="10"/>
    <path d="M19 78L31 64M37 87L45 73" stroke="#c36929"/>
  </>,
  Ведро: <>
    <path d="M14 28H86L76 92H24Z" fill="#49b1eb"/>
    <path d="M9 26H91M37 15V9H63V15" stroke="#286da9" strokeWidth="10"/>
    <path d="M37 43L40 77M63 43L60 77" stroke="white" strokeWidth="6"/>
  </>,
  Пятно: <path fill="#b25b2d" d="M12 43Q0 13 39 28C76 -17 64 37 89 38Q110 61 73 67C69 99 45 73 29 86Q5 90 22 64Q-5 58 12 43Z"/>,
  Пыль: <>
    <path fill="#9d92a3" d="M17 66Q-6 46 20 35Q16 9 44 23Q67 2 77 33Q102 38 85 63Q89 90 59 80Q37 98 32 77Q10 87 17 66Z"/>
    <path fill="none" d="M34 55C61 92 80 27 46 41Q36 51 52 54M14 22L8 12M80 75L94 86"/>
  </>,
  Фантик: <>
    <path d="M4 21L50 50L96 21V79L50 50L4 79Z" fill="#fb6390"/>
    <rect x="23" y="25" width="54" height="50" rx="12" fill="#c077f9"/>
    <path d="M36 67L48 33M55 67L67 33" stroke="white" strokeWidth="7"/>
  </>,
  Бумажка: <path d="M10 56L24 19L47 10L85 24L93 59L69 88L29 84ZM24 19L48 49L85 24M48 49L29 84M48 49L69 88" fill="#fff" stroke="#847189"/>,
  Паутинка: <path d="M6 6V91M6 6H94M6 6L76 76M6 6L38 88M6 6L88 38M6 80Q20 71 35 79Q45 62 65 65Q62 45 79 35Q71 20 80 6M6 49Q16 41 23 48Q30 35 40 40Q35 30 48 23Q41 16 49 6" fill="none"/>,
  Крошки: <path d="M19 48h3M42 23h1M58 59h5M81 37h1M33 77h1" stroke="#864225" strokeWidth="15"/>,
  Блеск: <path d="M46 5Q49 47 88 49Q50 53 46 95Q41 54 5 49Q42 44 46 5M79 5V29M67 17H91" fill="#fff" stroke="#ffbf16"/>,
};

export function CleaningIcon({ kind }: { kind: keyof typeof drawings }) {
  return <svg viewBox="0 0 100 100" aria-hidden stroke="#654563" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
    {drawings[kind]}
  </svg>;
}

const mess = ["Пятно","Фантик","Пыль","Бумажка","Пятно","Пыль","Фантик"] as const;
type Tool = "Губка" | "Ведро" | "Веник";
type Mess = typeof mess[number] | "Паутинка" | "Крошки";
function needed(kind: Mess, senior: boolean): Tool {
  if (kind === "Фантик" || kind === "Бумажка") return "Ведро";
  if (senior && (kind === "Пыль" || kind === "Крошки")) return "Веник";
  return "Губка";
}

export function CleanGame({ toddler, senior, idle, win }: Props) {
  const avatar = useGame(s => s.profiles[s.active].avatarId);
  const objects: Mess[] = senior ? ["Паутинка", ...mess, "Крошки"] : mess.slice(0, toddler ? 6 : 7);
  const tools: Tool[] = senior ? ["Губка", "Веник", "Ведро"] : ["Губка", "Ведро"];
  const [tool, select] = useState<Tool>("Губка");
  const [hint, suggest] = useState<Tool>();
  const [removed, update] = useState<number[]>([]);
  const { busy, pause } = useTurn();
  const remaining = objects.findIndex((_, i) => !removed.includes(i));
  const target = remaining < 0 ? undefined : needed(objects[remaining], senior);
  useEffect(() => {
    audio.speak(toddler ? "clean_touch" : senior ? "clean_sweep" : "clean_tools");
  }, [toddler, senior]);

  function clean(i: number) {
    if (busy || removed.includes(i)) return;
    const correct = needed(objects[i], senior);
    if (!toddler && tool !== correct) {
      suggest(correct);
      playSfx("wrong");
      audio.speak("clean_hint");
      return;
    }
    suggest(undefined);
    playSfx("drop");
    update([...removed, i]);
    if (removed.length + 1 === objects.length) pause(win, 500, true);
  }

  return <section className="cleaning" aria-label="Чистюля">
    <div className="lesson-progress" role="progressbar" aria-label="Чистота" aria-valuemin={0}
      aria-valuemax={objects.length} aria-valuenow={removed.length}>
      {objects.map((_, i) => <i key={i} data-filled={i < removed.length}/>)}
    </div>
    <div className="clean-room" data-small={toddler} onPointerMove={event => {
      if (!toddler || !event.buttons) return;
      const index = document.elementFromPoint(event.clientX, event.clientY)?.closest("button")?.dataset.dirt;
      if (index !== undefined) clean(Number(index));
    }}>
      <svg className="interior" viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden>
        <rect width="600" height="300" fill="#ffcf93"/>
        <rect width="600" height="145" fill="#b9e7d9"/>
        <path d="M0 144H600" stroke="#fff2cc" strokeWidth="12"/>
        <rect x="44" y="18" width="114" height="98" rx="9" fill="#81d7fa" stroke="#fff" strokeWidth="9"/>
        <circle cx="128" cy="45" r="15" fill="#ffed8a"/>
        <path d="M101 18V116M44 67H158" stroke="white" strokeWidth="6"/>
        <rect x="355" y="57" width="186" height="113" rx="26" fill="#ee8890"/>
        <rect x="335" y="116" width="226" height="60" rx="18" fill="#fba2a0"/>
        <ellipse cx="278" cy="225" rx="209" ry="55" fill="#81cccb" stroke="#effddf" strokeWidth="8"/>
      </svg>
      {objects.map((kind, i) => removed.includes(i)
        ? <span key={i} className="spark" data-final={busy}><CleaningIcon kind="Блеск"/></span>
        : <button key={i} data-dirt={i} aria-label={kind + " " + (i+1)}
          className={idle && i === remaining && (toddler || target === tool) ? "pulse" : ""}
          onPointerDown={() => toddler && clean(i)} onClick={() => clean(i)}>
          <CleaningIcon kind={kind}/>
        </button>)}
      {busy && <div className="clean-friend"><Mascot avatarId={avatar} mood="happy"/></div>}
    </div>
    {!toddler && <div className="lesson-row">
      {tools.map(name => <button key={name} aria-pressed={tool === name} aria-label={name}
        disabled={busy} className={name === (hint ?? (idle && target !== tool ? target : undefined)) ? "pulse" : ""}
        onClick={() => { select(name); suggest(undefined); playSfx("tap"); }}>
        <CleaningIcon kind={name}/>
      </button>)}
    </div>}
  </section>;
}
