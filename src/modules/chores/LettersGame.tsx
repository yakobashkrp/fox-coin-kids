import { useEffect, useState } from "react";
import { audio } from "../../core/audio";
import { playSfx } from "../../core/audio/sfx";
import { ItemIcon } from "./Art";
import type { Props } from "./Discovery";
import { shuffle, useTurn } from "./LearningGames";
import { WorldIcon } from "./WorldIcon";
import "./letters.css";

const words = {
  cat: "КОТ", house: "ДОМ", ball: "МЯЧ", moon: "ЛУНА",
  fish: "РЫБА", duck: "УТКА", cheese: "СЫР", juice: "СОК",
};
type Picture = keyof typeof words;

export function LetterBlocks() {
  return <svg viewBox="0 0 120 110" aria-hidden>
    {["А", "Б", "В"].map((letter, i) => <g key={letter}
      transform={`translate(${[34, 6, 62][i]} ${i ? 55 : 1})`}>
      <rect width="52" height="52" rx="10" fill={["#ef6063", "#148bc2", "#15997b"][i]} stroke="#fff7cc" strokeWidth="4"/>
      <text x="26" y="40" fontWeight="900" fontSize="40" textAnchor="middle" fill="white">{letter}</text>
    </g>)}
  </svg>;
}

function WordPicture({ id }: { id: Picture }) {
  if (id === "cat") return <WorldIcon name="Котик"/>;
  if (id === "fish") return <WorldIcon name="Рыбка"/>;
  if (id === "duck") return <WorldIcon name="Уточка"/>;
  if (id === "ball" || id === "cheese") return <ItemIcon id={id}/>;
  return <svg viewBox="0 0 100 100" strokeWidth="3" strokeLinejoin="round" aria-hidden>
    {id === "house" && <g stroke="#914923">
      <rect x="16" y="40" width="68" height="51" rx="5" fill="#ffbc58"/>
      <path d="M4 45L50 6L96 45H81L50 20L19 45Z" fill="#fa6045"/>
      <path d="M55 90V54H75V90" fill="#c86739"/>
      <path d="M25 54H46V75H25ZM35 54V75M25 64H46" fill="#8ae4ff"/>
    </g>}
    {id === "moon" && <>
      <circle cx="50" cy="50" r="48" fill="#41418f"/>
      <path d="M66 13A39 39 0 1 0 87 64Q32 76 66 13" fill="#ffe97d"/>
      <path d="M73 24L76 35L87 38L76 41L73 52L70 41L59 38L70 35Z" fill="white"/>
    </>}
    {id === "juice" && <>
      <path d="M44 74L67 9H87" fill="none" stroke="#e74e56" strokeWidth="6"/>
      <path d="M14 25H79L71 93H23Z" fill="#a4eaff66" stroke="#258eac"/>
      <path d="M20 41H73L67 88H27Z" fill="#ffa41b"/>
      <circle cx="76" cy="63" r="19" fill="#ffbc37" stroke="#ff861a"/>
      <path d="M76 46V80M59 63H93M64 51L88 75M64 75L88 51" stroke="#fff6b3"/>
    </>}
  </svg>;
}

function options(word: string, senior: boolean) {
  const others = shuffle([..."АБВКМРС"].filter(letter => letter !== word[0]));
  const letters = shuffle(senior ? [...word] : [word[0], ...others.slice(0, 2)]);
  if (letters.join("") === word) letters.push(letters.shift()!);
  return letters;
}

export function LettersGame({ senior, idle, win }: Props) {
  const [rounds] = useState(() => shuffle(Object.keys(words) as Picture[]).slice(0, 4)
    .map(id => ({ id, letters: options(words[id], senior) })));
  const [round, advance] = useState(0);
  const [placed, setPlaced] = useState<number[]>([]);
  const [hint, setHint] = useState(false);
  const { busy, pause } = useTurn();
  const { id, letters } = rounds[round];
  const word = words[id];
  const next = [...word].findIndex((_, i) => placed[i] == null || placed[i] === -1);

  useEffect(() => {
    if (round === 0) audio.speak(senior ? "letters_build" : "letters_first");
    audio.enqueue({ key: `word_${id}` });
  }, [id, round, senior]);

  function put(index: number) {
    if (busy || placed.includes(index)) return;
    if (letters[index] !== word[next]) {
      setHint(true);
      audio.speak("letters_retry");
      audio.enqueue({ key: `word_${id}` });
      return;
    }
    setHint(false);
    const slots = [...placed];
    slots[next] = index;
    setPlaced(slots);
    if (senior && slots.filter(i => i !== -1).length < word.length) {
      playSfx("tap");
      return;
    }
    playSfx("success");
    const last = round === rounds.length - 1;
    pause(last ? win : () => { setPlaced([]); advance(round + 1); }, 550, last);
  }

  return <section className="lesson letters" aria-label={`Раунд ${round + 1} из 4`}>
    <div className="lesson-progress" aria-hidden>
      {rounds.map(({ id }, i) => <i key={id} data-filled={i < round || (busy && i === round)}/>)}
    </div>
    <button className="word-picture focus:outline-none" aria-label={`Повторить слово ${word}`}
      disabled={busy} onClick={() => audio.speak(`word_${id}`)}><WordPicture id={id}/></button>
    {senior && <div className="word-row slots">
      {[...word].map((letter, i) => {
        const filled = placed[i] >= 0;
        return <button key={i} disabled={!filled || busy} data-filled={filled}
          aria-label={filled ? `Вернуть ${letter}` : `Клетка ${i+1}`}
          className="focus:outline-none" onClick={() => {
            setPlaced(placed.map((value, j) => i === j ? -1 : value));
            setHint(false);
            playSfx("tap");
          }}>{filled && letter}</button>;
      })}
    </div>}
    <div className="word-row alphabet" key={id}>
      {letters.map((letter, i) => <button key={i} aria-label={letter}
        disabled={busy || placed.includes(i)} data-used={senior && placed.includes(i)}
        className={`focus:outline-none ${!busy && (idle || hint) && letter === word[next] ? "pulse" : ""}`}
        onClick={() => put(i)}>{letter}</button>)}
    </div>
  </section>;
}
