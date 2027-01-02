import "./mascot.css";
import { useId } from "react";
import { ItemArt } from "../ui/ItemIcon";
import type { Extra } from "../../core/data/catalog";
import type { ChildProfile } from "../../core/data/types";

export const avatars = {
  "🦊": "Лисёнок",
  "🐰": "Зайчонок",
  "🐻": "Медвежонок",
  "🐼": "Панда",
  "🐐": "Козочка",
};
type Animal = keyof typeof avatars;
type Mood = ChildProfile["mood"];
const animalFor = (id: string): Animal =>
  Object.hasOwn(avatars, id) ? (id as Animal) : "🦊";
export const avatarName = (id: string) => avatars[animalFor(id)];

const coats = {
  "🐐": {
    light: "#fffdf0",
    dark: "#f1ca94",
    paw: "#815148",
    belly: "#fff7df",
    scarf: "#2ab5ab",
  },
  "🦊": {
    light: "#ffad3d",
    dark: "#f56320",
    paw: "#a94422",
    belly: "#fff3da",
    scarf: "#168e89",
  },
  "🐰": {
    light: "#fffefd",
    dark: "#e3d6ee",
    paw: "#c4b4db",
    belly: "#fffdfc",
    scarf: "#cb5288",
  },
  "🐻": {
    light: "#e59b5c",
    dark: "#ae592e",
    paw: "#743a26",
    belly: "#ffdfaa",
    scarf: "#277eac",
  },
  "🐼": {
    light: "#fffefa",
    dark: "#e1e4ee",
    paw: "#323349",
    belly: "#fffefd",
    scarf: "#249a69",
  },
};

// Координаты головных уборов и очков заданы до наклона головы.
// Шарф привязан к туловищу и уходит под подбородок.
const fits = {
  "🦊": {
    wear_cap: "translate(78 0) scale(1.48 .92)",
    wear_crown: "translate(159 0) scale(1.12 .75) translate(-60 0)",
    wear_bow: "translate(51 56) rotate(-21) scale(.73) translate(-60 -52)",
    wear_glasses: "translate(159 130) scale(2.233 1.86) translate(-60 -55)",
    wear_scarf: "translate(159 190) scale(1.53 1) translate(-60 0)",
  },
  "🐰": {
    wear_cap: "translate(83 -35) scale(1.38 1.26)",
    wear_crown: "translate(159 -35) scale(1.02 1.05) translate(-60 0)",
    wear_bow: "translate(66 27) rotate(-16) scale(.78 .86) translate(-60 -52)",
    wear_glasses: "translate(159 130) scale(2.233 2.08) translate(-60 -55)",
    wear_scarf: "translate(159 192) scale(1.38 .96) translate(-60 0)",
  },
  "🐻": {
    wear_cap: "translate(86 0) scale(1.34 .86)",
    wear_crown: "translate(159 1) scale(.98 .68) translate(-60 0)",
    wear_bow: "translate(55 47) rotate(-23) scale(.68) translate(-60 -52)",
    wear_glasses: "translate(159 130) scale(2.233 1.88) translate(-60 -55)",
    wear_scarf: "translate(159 191) scale(1.55 1) translate(-60 0)",
  },
  "🐼": {
    wear_cap: "translate(89 1) scale(1.28 .85)",
    wear_crown: "translate(159 1) scale(.94 .69) translate(-60 0)",
    wear_bow: "translate(52 49) rotate(-18) scale(.7) translate(-60 -52)",
    wear_glasses: "translate(159 130) scale(2.233 1.95) translate(-60 -55)",
    wear_scarf: "translate(159 192) scale(1.51 .98) translate(-60 0)",
  },
  "🐐": {
    wear_cap: "translate(98 1) scale(1.12 .88)",
    wear_crown: "translate(159 2) scale(.86 .7) translate(-60 0)",
    wear_bow: "translate(34 77) rotate(-23) scale(.57) translate(-60 -52)",
    wear_glasses: "translate(159 130) scale(2.233 1.78) translate(-60 -55)",
    wear_scarf: "translate(159 190) scale(1.42 1) translate(-60 0)",
  },
};

const ink = "#48262a";
const outline = "#79432e";
const sides = ["", "translate(318 0) scale(-1 1)"];

function Ear({ animal, fur }: { animal: Animal; fur: string }) {
  if (animal === "🐐") return <>
    <path fill={fur} stroke={outline} strokeWidth="4" d="M75 76Q44 50 7 63Q-3 122 30 119Q56 117 75 76Z"/>
    <path fill="#f29785" d="M57 82Q34 67 15 75Q15 111 33 105Q48 100 57 82"/>
    <path fill="#ffcdc0" d="M20 78Q32 72 49 83Q31 80 22 92Z"/>
  </>;
  if (animal === "🦊") return <>
    <path fill={fur} stroke={outline} strokeWidth="5" d="M34 116Q8 -6 42 13Q89 26 119 76Z"/>
    <path fill="#944022" d="M43 99Q25 16 53 36L99 78Z"/>
    <path fill="#ffac94" d="M51 92L47 50 84 80 62 75 66 86Z"/>
    <path fill="#ffdc8c" d="M32 44Q26 4 65 29Q33 18 32 44"/>
  </>;
  if (animal === "🐰") return <>
    <path fill={fur} stroke={outline} strokeWidth="5" d="M77 109C-13 -50 90 -139 130 70Z"/>
    <path fill="#f495a2" d="M84 83C18 -26 82 -98 113 69Z"/>
    <path fill="#ffcad4" d="M84 67Q53 -11 77 -25Z"/>
  </>;
  const panda = animal === "🐼";
  return <>
    <circle cx="65" cy="65" r={panda ? 51 : 47} fill={panda ? "#403749" : fur} stroke={outline} strokeWidth="5"/>
    <circle cx="65" cy="66" r="32" fill={panda ? "#282137" : "#8f462e"}/>
    <circle cx="68" cy="72" r="25" fill={panda ? "#786073" : "#ffb18b"}/>
    <path d="M34 50Q41 35 56 33" fill="none" stroke="#fff9cd" opacity=".53" strokeWidth="6"/>
  </>;
}

function Face({ animal, mood, blush, iris }: {
  animal: Animal; mood: Mood; blush: string; iris: string;
}) {
  const panda = animal === "🐼";
  const bunny = animal === "🐰";
  const asleep = mood === "sleeping";
  const tired = mood === "sleepy";
  const hungry = mood === "hungry";
  const happy = mood === "happy";
  const surprised = mood === "surprised";
  return <>
    {animal === "🐐" && <>
      <ellipse cx="159" cy="175" rx="60" ry="43" fill="#fff6df"/>
      <path fill="#fffef3" stroke="#eec590" strokeWidth="3" d="M98 57Q106 22 145 38Q185 13 202 41Q232 40 221 75Q188 78 182 60Q170 91 136 81L139 68Q103 90 98 57Z"/>
    </>}
    {[92, 226].map((x, i) => (
      <g key={x}>
        {panda && <ellipse cx={x} cy="136" rx="40" ry="49" fill="#42384a"
          transform={`rotate(${i ? -32 : 32} ${x} 136)`}/>}
        <ellipse cx={x + (i ? 16 : -16)} cy="172" rx="31" ry="16" fill={blush}/>
        <path d={`M${x + (i ? 10 : -22)} 172l3 -4m7 4 3 -4`} stroke="#fff2d6" strokeWidth="3" opacity=".78"/>
        {happy || asleep ? (
          <path d={`M${x-18} ${happy ? 137 : 130}q18 ${happy ? -30 : 19} 36 0`}
            stroke={panda ? "#fff6db" : ink} fill="none" strokeWidth="8"/>
        ) : (
          <g transform={`translate(${x} 130) scale(${tired ? "1 .43" : surprised ? "1.2 1.21" : hungry ? "1.08 1.08" : "1"})`}>
            <g className="pet-eyes">
              <ellipse rx="20" ry="24" fill="#fff9ea"/>
              <ellipse rx="17" ry="21" fill={iris} stroke="#301d25" strokeWidth="2"/>
              <circle cy="-3" r="13" fill="#261924"/>
              <circle cx="-6" cy="-8" r="6.5" fill="white"/>
              <circle cx="6" cy="8" r="3.5" fill="#fff7db"/>
            </g>
            {tired && <path d="M-19 -12Q0 -4 19 -12" stroke={ink} strokeWidth="10" fill="none"/>}
          </g>
        )}
        {!asleep && <path d={`M${x-12} ${surprised ? 77 : 83}q12 ${surprised || happy ? -13 : -6} 24 0`}
          fill="none" stroke={panda ? "#aa7970" : "#854432"} strokeWidth="6"
          transform={hungry ? `rotate(${i ? 29 : -29} ${x} 83)` : undefined}/>}
        {bunny && <path d={i ? "M255 161l29 -7m-28 18 27 7" : "M63 161l-29 -7m28 18 -27 7"}
          stroke="#97728b" strokeWidth="4"/>}
      </g>
    ))}
    <path fill={bunny ? "#ea7484" : ink} d="M142 155C140 141 178 141 176 155Q159 180 142 155"/>
    <ellipse cx="154" cy="151" rx="6" ry="3" fill="white" opacity=".54"/>
    {tired || surprised ? (
      <ellipse cx="159" cy="189" rx={tired ? 16 : 11} ry={tired ? 20 : 13} fill={ink}/>
    ) : (
      <path d={hungry ? "M143 192q16 -18 32 0"
        : happy ? "M130 176Q159 185 188 176C182 218 136 218 130 176Z"
        : asleep ? "M147 180q12 9 24 0" : "M135 177Q145 197 159 177Q173 197 183 177"}
        stroke={ink} fill={happy ? ink : "none"} strokeWidth="5"/>
    )}
    {(happy || tired) && <path d={happy ? "M141 195Q159 185 177 195Q159 213 141 195" : "M149 199Q159 188 169 199Q159 211 149 199"} fill="#ff8687"/>}
    {asleep && <g fill="#c4f4ff" stroke="#fff" strokeWidth="3">
      <circle cx="186" cy="162" r="11"/><circle cx="207" cy="149" r="6"/>
    </g>}
  </>;
}

export function Mascot({ avatarId, mood, equipped = [] }: {
  avatarId: string;
  mood: Mood;
  equipped?: Extra[];
}) {
  const animal = animalFor(avatarId);
  const coat = coats[animal];
  const id = useId();
  const fur = `url(#${id}-fur)`;
  const fox = animal === "🦊";
  const bunny = animal === "🐰";
  const panda = animal === "🐼";
  const goat = animal === "🐐";
  const earTilt = { neutral: 0, happy: -5, hungry: -9, surprised: 6, sleepy: -12, sleeping: -14 }[mood];
  function wear(item: keyof typeof fits[Animal]) {
    return equipped.includes(item) && (
      <g transform={fits[animal][item]}><ItemArt id={item}/></g>
    );
  }
  return (
    <svg viewBox="0 0 360 340" className="h-full w-full overflow-hidden"
      aria-hidden data-avatar={animal} data-mood={mood} strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <radialGradient id={id + "-fur"} cx=".37" cy=".24" r=".78">
          <stop stopColor="#fff8d8"/>
          <stop offset=".32" stopColor={coat.light}/>
          <stop offset="1" stopColor={coat.dark}/>
        </radialGradient>
        <linearGradient id={id + "-iris"} x2="0" y2="1">
          <stop stopColor="#2b1928"/><stop offset="1" stopColor="#b86734"/>
        </linearGradient>
        <radialGradient id={id + "-blush"}>
          <stop stopColor="#ff8178" stopOpacity=".93"/>
          <stop offset="1" stopColor="#ff8875" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id={id + "-shadow"}>
          <stop stopColor="#64352c" stopOpacity=".46"/>
          <stop offset="1" stopColor="#64352c" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="180" cy="315" rx={fox ? 158 : 134} ry="23" fill={`url(#${id}-shadow)`}/>
      <g transform={fox ? "translate(9 0)" : "translate(21 0)"}>
        {fox && <>
          <path fill={fur} stroke={outline} strokeWidth="5" d="M175 296Q185 223 249 209Q311 193 332 131Q378 325 175 296Z"/>
          <path fill={coat.belly} d="M331 140Q349 205 320 249L311 222 292 233 287 202 268 205Q311 189 331 140"/>
        </>}
        {bunny && <circle cx="240" cy="268" r="30" fill={fur} stroke={outline} strokeWidth="4"/>}
        <ellipse cx="159" cy="242" rx="78" ry="77" fill={panda ? coat.paw : fur} stroke={outline} strokeWidth="5"/>
        <ellipse cx="159" cy="255" rx="49" ry="56" fill={coat.belly}/>
        {sides.map(transform => (
          <g key={transform} transform={transform}>
            <ellipse cx="100" cy="294" rx="36" ry="29" fill={coat.paw} stroke={outline} strokeWidth="4"/>
            {goat ? <path d="M99 304v16" stroke={ink} strokeWidth="5"/> : (
              <g fill={bunny ? "#ff9faf" : coat.light} opacity=".82">
                <ellipse cx="100" cy="301" rx="16" ry="11"/>
                <circle cx="83" cy="288" r="5"/><circle cx="98" cy="281" r="6"/><circle cx="113" cy="285" r="5"/>
              </g>
            )}
            <g className={mood === "hungry" ? "belly-rub" : undefined}>
              <path d="M76 231Q68 276 126 283Q150 276 134 253Q111 251 108 229Z"
                fill={panda ? coat.paw : fur} stroke={outline} strokeWidth="4"/>
              <circle cx="127" cy="267" r="17" fill={bunny ? coat.light : coat.paw}/>
              <path d="M119 272l-2 7m13 -6 -1 8" stroke={outline} strokeWidth="3"/>
            </g>
          </g>
        ))}
        <g className="pet-breath">
          {wear("wear_scarf") || <g stroke={outline} strokeWidth="4">
            <path d="M90 213Q159 239 228 213L217 241 159 264 101 241Z" fill={coat.scarf}/>
            <path d="M102 235L159 253 216 235" fill="none" stroke="#fff6b9" strokeWidth="5"/>
          </g>}
          <g transform={mood === "sleeping" ? "translate(0 10) rotate(-5 159 215)"
            : mood === "sleepy" ? "translate(0 6)" : undefined}>
            <g transform={bunny ? "translate(16 53) scale(.9 .78)" : undefined}>
              {sides.map(transform => (
                <g key={transform} transform={transform}>
                  {goat && <>
                    <path fill="#c28253" stroke={outline} strokeWidth="4" d="M68 61Q51 43 58 11Q61 3 67 13Q78 30 100 45L93 70Z"/>
                    <path stroke="#ffe0a1" strokeWidth="5" d="M62 29L72 24M67 44L82 37"/>
                  </>}
                  <g transform={`rotate(${earTilt} 77 80)`}>
                    <g className="pet-ear"><Ear animal={animal} fur={fur}/></g>
                  </g>
                </g>
              ))}
              {fox ? <>
                <path fill={fur} stroke={outline} strokeWidth="5"
                  d="M17 144Q28 54 135 47L123 31 154 41 171 23 175 44Q282 45 301 144L315 139 302 163 312 166Q265 233 159 233T6 166L16 163 3 139Z"/>
                <path fill={coat.belly} d="M12 167Q59 127 112 163Q159 188 206 163Q259 127 306 167Q263 230 159 230T12 167"/>
              </> : <>
                <path fill={fur} stroke={outline} strokeWidth="5" d="M26 152Q32 35 159 35T292 152Q296 234 159 234T26 152Z"/>
                {!goat && <ellipse cx="159" cy="175" rx={bunny ? 78 : 57} ry="44" fill={coat.belly}/>}
                {bunny && <path fill="white" d="M124 52Q114 26 148 39Q146 16 175 35L196 52"/>}
              </>}
              <Face animal={animal} mood={mood} blush={`url(#${id}-blush)`} iris={`url(#${id}-iris)`}/>
              {wear("wear_glasses")}
              {wear("wear_cap")}
              {wear("wear_crown")}
              {wear("wear_bow")}
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
