import { useEffect, useRef, useState } from "react";
import { Howl } from "howler";
import { audio } from "../../core/audio";
import { useGame } from "../../core/store";
import { ItemIcon, names, type Item } from "./Art";
import { Quiz, type Round, type Props } from "./Discovery";
import { shuffle } from "./LearningGames";
import { WorldIcon, type WorldName } from "./WorldIcon";

import { advancedOdd, simpleOdd } from "./odd";
import { OddArt } from "./OddArt";
import "./odd.css";

export const sounds = {
  Котик: "cat", Собачка: "dog", Корова: "cow", Уточка: "duck",
  Лягушка: "frog", Козочка: "goat", Лошадка: "horse neigh", Петушок: "rooster",
} as const;
type Animal = keyof typeof sounds;

function AnimalCall({ animal, solved }: { animal: Animal; solved: boolean }) {
  const enabled = useGame(s => s.settings.sfxEnabled);
  const [silent, setSilent] = useState(!enabled);
  const clip = useRef<Howl | null>(null);
  const timer = useRef(0);
  useEffect(() => {
    if (!enabled || solved) return;
    let active = true;
    const failed = () => { if (active) setSilent(true); };
    try {
      const sound = new Howl({
        src: [import.meta.env.BASE_URL + "audio/sfx/animals/" + encodeURIComponent(sounds[animal]) + ".mp3"],
        volume: 0.55, onloaderror: failed, onplayerror: failed,
      });
      clip.current = sound;
      // Дожидаемся окончания вопроса диктора, включая локальный синтез.
      const play = () => {
        if (audio.busy) timer.current = window.setTimeout(play, 100);
        else sound.play();
      };
      timer.current = window.setTimeout(play, 100);
    } catch { failed(); }
    return () => {
      active = false;
      clearTimeout(timer.current);
      clip.current?.unload();
      clip.current = null;
    };
  }, [animal, enabled, solved]);
  if (silent || solved) return <WorldIcon name={animal}/>;
  return <button aria-label="Повторить звук" className="animal-call" onClick={() => {
    clearTimeout(timer.current);
    audio.stop();
    clip.current?.stop().play();
  }}>
    <svg viewBox="0 0 100 100" aria-hidden>
      <path d="M8 36H25L51 14V86L25 64H8Z" fill="#137779"/>
      <path d="M63 34Q80 50 63 66M75 20Q105 50 75 80" fill="none" stroke="#137779" strokeWidth="8" strokeLinecap="round"/>
    </svg>
  </button>;
}

const food: [WorldName, WorldName, WorldName, WorldName][] = [
  ["Зайчик","Морковка","Рыбка","Мёд"], ["Котик","Рыбка","Трава","Морковка"],
  ["Корова","Трава","Рыбка","Мёд"], ["Мишка","Мёд","Трава","Морковка"],
];
const homes: [WorldName, WorldName][] = [
  ["Корова","Ферма"], ["Мишка","Лес"], ["Рыбка","Море"], ["Белый медведь","Арктика"],
];
function worldChoices(items: WorldName[]) {
  return items.map(name => ({ name, art: <WorldIcon name={name}/> }));
}
function animalRounds(toddler: boolean, senior: boolean): Round[] {
  if (toddler) {
    const animals = shuffle(Object.keys(sounds) as Animal[]);
    return animals.slice(0,4).map((answer, i) => ({
      cue: "animal_sound", answer,
      prompt: solved => <AnimalCall key={answer} animal={answer} solved={solved}/>,
      choices: worldChoices([answer, animals[i+4], animals[(i+1)%4]]),
    }));
  }
  if (senior) return homes.map(([animal, answer]) => ({
    cue: "animal_home", answer, prompt: () => <WorldIcon name={animal}/>,
    choices: worldChoices(homes.map(([,home]) => home)),
  }));
  return food.map(([animal, answer, a, b]) => ({
    cue: "animal_food", answer, prompt: () => <WorldIcon name={animal}/>,
    choices: worldChoices([answer,a,b]),
  }));
}
export function Animals(props: Props) {
  const [rounds] = useState(() => animalRounds(!!props.toddler, props.senior));
  return <Quiz {...props} rounds={rounds}/>;
}

const sizes = ["Маленький", "Средний", "Большой"];
export function Sizes({ item, placed }: { item: Item; placed: number }) {
  return <svg viewBox="0 0 240 116" aria-hidden>
    {[40,64,94].map((size,i) => <svg key={size} x={[6,62,139][i]} y={105-size} width={size} height={size}>
      {placed > i ? <ItemIcon id={item}/> : <rect width="95%" height="95%" x="2%" y="2%" rx="18%"
        fill="#d2f5e6" stroke="#26967e" strokeDasharray="6 4" strokeWidth="3"/>}
    </svg>)}
  </svg>;
}
function logicRounds(toddler: boolean, senior: boolean, cards: ReturnType<typeof advancedOdd.peek>): Round[] {
  const puzzles = cards.map(({ group, answer }): Round => ({
    cue: "logic_odd", answer,
    choices: [...group, answer].map(name => ({ name, art: <OddArt name={name}/> })),
  }));
  if (senior) return [
    puzzles[0],
    {
      cue: "logic_next", answer: names.ball,
      choices: (["ball","apple","car"] as const).map(id => ({ name: names[id], art: <ItemIcon id={id}/> })),
      prompt: solved => <svg viewBox="0 0 500 100" aria-hidden>
        {(["ball","apple","ball","apple","ball"] as const).map((id,i) =>
          <svg key={i} x={100*i} width="100" height="100">
            {i < 4 || solved ? <ItemIcon id={id}/> :
              <g>
                <rect x="6" y="6" width="88" height="88" rx="20" fill="none" stroke="#279987" strokeWidth="5" strokeDasharray="9 6"/>
                <text x="50" y="74" textAnchor="middle" fontSize="68" fontWeight="bold" fill="#157b71">?</text>
              </g>}
          </svg>)}
      </svg>,
    },
    puzzles[1],
  ];
  const sizeRounds: Round[] = (["bear","car","apple"] as const).map((item,i) => {
    const target = i === 1 ? 0 : 2;
    return {
      cue: toddler ? (["logic_bear","logic_car","logic_apple"] as const)[i] : "logic_order",
      answer: toddler ? sizes[target] : sizes,
      prompt: (_, placed) => toddler
        ? <svg viewBox="0 0 100 100" aria-hidden>
          <circle cx="50" cy="50" r={target ? 45 : 19} fill="#87e7d7" stroke="#248379" strokeWidth="4"/>
        </svg>
        : <Sizes item={item} placed={placed}/>,
      choices: (toddler ? [0,2] : [0,1,2]).map(n => ({
        name: sizes[n], art: <svg viewBox="0 0 100 100" aria-hidden>
          <svg x={30-15*n} y={60-30*n} width={40+30*n} height={40+30*n}><ItemIcon id={item}/></svg>
        </svg>,
      })),
    };
  });
  return [...puzzles, ...sizeRounds];
}
export function Logic(props: Props) {
  const deck = props.senior ? advancedOdd : simpleOdd;
  const [cards] = useState(() => deck.peek(props.senior ? 2 : props.toddler ? 1 : 0));
  useEffect(() => { if (cards.length) deck.commit(cards); }, [deck, cards]);
  return <Quiz {...props} rounds={logicRounds(!!props.toddler, props.senior, cards)}/>;
}
