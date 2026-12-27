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

function Ear({ animal, fur }: { animal: Animal; fur: string }) {
  if (animal === "🐐") return (
    <g strokeLinecap="round">
      <path fill="#c28253" stroke="#925439" strokeWidth="4" d="M68 61Q51 43 58 8Q61 0 67 10Q78 30 100 45L93 70Z" />
      <path stroke="#ffe0a1" strokeWidth="5" d="M62 29L72 24M67 44L82 37" />
      <path fill={fur} stroke="#d99866" strokeWidth="3" d="M64 74Q28 51 0 61Q-16 114 24 120Q46 122 64 74" />
      <path fill="#f79487" d="M45 83Q11 65 7 76Q7 120 31 106Z" />
    </g>
  );
  if (animal === "🦊")
    return (
      <>
        <path fill={fur} d="M34 116Q9 1 36 9Q90 18 126 74" />
        <path fill="#943924" d="M46 94Q27 11 54 34L101 72" />
        <path fill="#ff997d" d="M52 92L49 51 84 79" />
      </>
    );
  if (animal === "🐰")
    return (
      <>
        <path
          fill={fur}
          stroke="#d7c9e7"
          strokeWidth="3"
          d="M77 109C-24 -52 98 -138 130 70Z"
        />
        <path fill="#ffa8b6" d="M84 83C18 -38 82 -104 113 69Z" />
        <path fill="#ffcad4" d="M84 67Q53 -11 77 -25Z" />
      </>
    );
  return (
    <g>
      <circle
        cx="69"
        cy="63"
        r="48"
        fill={animal === "🐻" ? "#ae592e" : "#323349"}
      />
      <circle
        cx="69"
        cy="63"
        r="33"
        fill={animal === "🐻" ? "#773721" : "#53516b"}
      />
      <circle
        cx="72"
        cy="69"
        r="25"
        fill={animal === "🐻" ? "#ffb18b" : "#72677f"}
      />
    </g>
  );
}

function Face({ animal, mood }: { animal: Animal; mood: Mood }) {
  const panda = animal === "🐼";
  const bunny = animal === "🐰";
  const asleep = mood === "sleeping";
  const tired = mood === "sleepy";
  const hungry = mood === "hungry";
  const happy = mood === "happy";
  const ink = "#42242a";
  return (
    <>
      {animal === "🐐" && <>
        <ellipse cx="159" cy="175" rx="60" ry="43" fill="#fff6df" />
        <path fill="#fffef3" d="M93 52Q106 18 145 38Q185 9 202 41Q232 40 221 75Q188 78 182 60Q170 91 136 81L139 68Q103 90 93 52" />
        <path fill="#e7b780" d="M145 155Q159 163 173 155L159 172Z" />
      </>}
      {[92, 226].map((x, i) => (
        <g key={x} strokeLinecap="round">
          {panda && (
            <ellipse
              cx={x}
              cy="136"
              rx="39"
              ry="49"
              fill="#37364c"
              transform={`rotate(${i ? -32 : 32} ${x} 136)`}
            />
          )}
          <ellipse
            cx={x + (i ? 15 : -15)}
            cy="170"
            rx="19"
            ry="10"
            fill="#ff968a"
            opacity=".86"
          />
          {happy || asleep ? (
            <path
              d={`M${x - 17} ${happy ? 137 : 130}q17 ${happy ? -26 : 16} 34 0`}
              stroke={panda ? "white" : ink}
              fill="none"
              strokeWidth="8"
            />
          ) : (
            <g transform={tired ? "translate(0 77) scale(1 .45)" : undefined}>
              <ellipse cx={x} cy="130" rx="17" ry="22" fill="#fff9ea" />
              <ellipse cx={x} cy="131" rx="14" ry="19" fill="#33212b" />
              <circle cx={x - 4} cy="124" r="6" fill="white" />
              <circle cx={x + 5} cy="139" r="3" fill="#ffcd98" />
            </g>
          )}
          {!asleep && (
            <path
              d={`M${x - 10} 91q10 -5 20 0`}
              fill="none"
              stroke={panda ? "#656078" : bunny ? "#aa88ad" : "#ffda95"}
              strokeWidth="7"
              transform={hungry ? `rotate(${i ? 27 : -27} ${x} 91)` : undefined}
            />
          )}
          {bunny && (
            <path
              d={
                i ? "M255 157l34 -8m-33 19 30 7" : "M63 157l-34 -8m33 19 -30 7"
              }
              stroke="#92739b"
              strokeWidth="4"
            />
          )}
        </g>
      ))}
      <path
        fill={bunny ? "#f17f91" : ink}
        d="M141 155C141 142 177 142 177 155Q159 181 141 155"
      />
      <ellipse cx="153" cy="152" rx="6" ry="3" fill="white" opacity=".4" />
      {tired || mood === "surprised" ? (
        <ellipse cx="159" cy="188" rx="12" ry="16" fill={ink} />
      ) : (
        <path
          d={
            hungry
              ? "M147 190q12 -13 24 0"
              : happy
                ? "M131 177Q159 186 187 177Q159 235 131 177"
                : asleep
                  ? "M147 180q12 9 24 0"
                  : "M135 177Q145 193 159 177Q173 193 183 177"
          }
          stroke={ink}
          fill={happy ? "#f87573" : "none"}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {asleep && (
        <g fill="#c4f4ff" stroke="#fff" strokeWidth="3">
          <circle cx="186" cy="156" r="12" />
          <circle cx="206" cy="135" r="7" />
        </g>
      )}
    </>
  );
}

export function Mascot({ avatarId, mood, equipped = [] }: {
  avatarId: string;
  mood: Mood;
  equipped?: Extra[];
}) {
  const goatFit = {
    wear_cap: "translate(98 2) scale(1.04 .84)",
    wear_crown: "translate(103 1) scale(.93 .79)",
    wear_bow: "translate(29 78) rotate(-18) scale(.62) translate(-60 -52)",
    wear_glasses: "translate(159 130) scale(2.233 1.68) translate(-60 -55)",
    wear_scarf: "translate(69 201) scale(1.5 .93)",
  };
  // У зайчонка голова вместе с головным убором уже уменьшена внутри группы SVG.
  const roundFit = {
    wear_cap: "translate(79 -10) scale(1.4 .98)",
    wear_crown: "translate(92 -8) scale(1.12 .89)",
    wear_bow: "translate(62 49) rotate(-18) scale(.76) translate(-60 -52)",
  };
  const animal = animalFor(avatarId);
  const fit: Partial<typeof goatFit> = animal === "🐐" ? goatFit : animal === "🦊" ? {} : roundFit;
  function wear(id: Extract<Extra, `wear_${string}`>, transform: string) {
    return equipped.includes(id) && (
      <g transform={fit[id] ?? transform}>
        <ItemArt id={id} />
      </g>
    );
  }
  const coat = coats[animal];
  const gradient = useId();
  const fur = `url(#${gradient})`;
  const fox = animal === "🦊";
  const bunny = animal === "🐰";
  const panda = animal === "🐼";
  const sides = ["", "translate(318 0) scale(-1 1)"];
  return (
    <svg
      viewBox="0 0 360 340"
      className="h-full w-full overflow-visible"
      aria-hidden
      data-avatar={animal}
      data-mood={mood}
    >
      <defs>
        <linearGradient id={gradient} x2="0" y2="1">
          <stop stopColor={coat.light} />
          <stop offset="1" stopColor={coat.dark} />
        </linearGradient>
      </defs>
      <ellipse
        cx="180"
        cy="313"
        rx={fox ? 135 : 113}
        ry="17"
        fill="#145548"
        opacity=".23"
      />
      <g transform={fox ? undefined : "translate(21 0)"}>
        {fox && (
          <>
            <path
              fill="#e9581a"
              d="M175 296Q185 223 249 209Q323 193 340 131Q389 325 175 296"
            />
            <path
              fill="#fff3da"
              d="M340 131Q363 207 329 250L319 222 300 233 295 202 267 204Q325 189 340 131"
            />
          </>
        )}
        {bunny && <circle cx="240" cy="268" r="30" fill="#fffdfb" />}
        <ellipse
          cx="159"
          cy="242"
          rx="78"
          ry="77"
          fill={panda ? coat.paw : fur}
        />
        <ellipse cx="159" cy="255" rx="48" ry="55" fill={coat.belly} />
        {sides.map((transform) => (
          <g key={transform} transform={transform}>
            <ellipse cx="102" cy="293" rx="37" ry="29" fill={coat.paw} />
            {!fox && (
              <ellipse
                cx="102"
                cy="298"
                rx="18"
                ry="13"
                fill={bunny ? "#ffa6b5" : coat.light}
                opacity=".7"
              />
            )}
            <g className={mood === "hungry" ? "belly-rub" : undefined}>
              <path
                d="M90 237Q83 274 136 269"
                fill="none"
                stroke={panda ? coat.paw : coat.dark}
                strokeWidth="31"
                strokeLinecap="round"
              />
              <circle
                cx="129"
                cy="268"
                r="17"
                fill={bunny ? coat.light : coat.paw}
              />
            </g>
          </g>
        ))}
        <g
          transform={
            mood === "sleeping"
              ? "translate(0 15) rotate(-9 159 215)"
              : mood === "sleepy"
                ? "translate(0 8)"
                : undefined
          }
        >
          <g transform={bunny ? "translate(26 56) scale(.84 .76)" : undefined}>
            {sides.map((transform) => (
              <g key={transform} transform={transform}>
                <Ear animal={animal} fur={fur} />
              </g>
            ))}
            {fox ? (
              <>
                <path
                  fill={fur}
                  d="M17 144Q28 54 135 47L123 31 154 41 171 23 175 44Q282 45 301 144L315 139 302 163 312 166Q265 233 159 233T6 166L16 163 3 139Z"
                />
                <path
                  fill="#fff6df"
                  d="M9 162Q59 126 112 166Q159 191 206 166Q259 126 309 162Q270 233 159 233T9 162"
                />
              </>
            ) : (
              <>
                <path
                  fill={fur}
                  d="M26 152Q32 35 159 35T292 152Q296 234 159 234T26 152"
                />
                {animal === "🐻" && (
                  <ellipse
                    cx="159"
                    cy="171"
                    rx="56"
                    ry="45"
                    fill={coat.belly}
                  />
                )}
                {bunny && (
                  <path
                    fill="white"
                    d="M124 52Q114 26 148 39Q146 16 175 35L196 52"
                  />
                )}
              </>
            )}
            <Face animal={animal} mood={mood} />
            {/* Центры линз совпадают с глазами (92, 130) и (226, 130). */}
            {wear("wear_glasses", "translate(159 130) scale(2.233 1.85) translate(-60 -55)")}
            {wear("wear_cap", "translate(63 -19) scale(1.75 1.16)")}
            {wear("wear_crown", "translate(77 -16) scale(1.37 1.02)")}
            {wear("wear_bow", "translate(50 49) rotate(-18) scale(.88 .8) translate(-60 -52)")}
          </g>
        </g>
        {wear("wear_scarf", "translate(66 195) scale(1.55 1.04)") || (
          <g>
            <path
              d="M94 220Q161 247 224 220L216 242 156 263 102 242Z"
              fill={coat.scarf}
            />
            <path
              d="M102 235L158 252 216 235"
              fill="none"
              stroke="#fff6b9"
              strokeWidth="5"
            />
          </g>
        )}
      </g>
    </svg>
  );
}
