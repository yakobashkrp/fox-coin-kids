import { motion, useAnimationControls } from "framer-motion";
import { ItemIcon } from "../../components/ui/ItemIcon";
import { DreamIcon } from "../../components/ui/DreamIcon";
import { playSfx } from "../../core/audio/sfx";
import {
  itemNames,
  dreamIds,
  type Extra,
  dreamNames,
  type DreamId,
  type ItemId,
} from "../../core/data/catalog";
import "./room.css";

const reactions = {
  need_umbrella: { rotate: [0, -15, 10, -8, 0] },
  want_ball: { y: [0, -38, 0, -18, 0], rotate: [0, 22, 0] },
  want_car: { x: [0, -38, 16, 0] },
  want_lights: {
    scale: [1, 1.12, 1],
    filter: ["brightness(1)", "brightness(1.4)", "brightness(1)"],
  },
  want_helicopter: {
    x: [0, -35, 15, 0],
    y: [0, -32, -12, 0],
    rotate: [0, -10, 8, 0],
  },
  dream_scooter: { x: [0, -15, 8, 0], rotate: [0, -8, 4, 0] },
  dream_swing: { rotate: [0, 15, -15, 10, 0] },
  dream_treehouse: { scale: [1, 1.16, 1], y: [0, -8, 0] },
} satisfies Partial<Record<ItemId | DreamId, object>>;

function Decoration({ id }: { id: keyof typeof reactions }) {
  const controls = useAnimationControls();
  const dream =
    id === "dream_scooter" || id === "dream_swing" || id === "dream_treehouse";
  return (
    <button
      aria-label={dream ? dreamNames[id] : itemNames[id]}
      className={`decoration ${id}`}
      onClick={() => {
        playSfx("tap");
        void controls.start({
          ...reactions[id],
          transition: { duration: 0.85, ease: "easeInOut" },
        });
      }}
    >
      <motion.span animate={controls}>
        {dream ? <DreamIcon id={id} /> : <ItemIcon id={id} />}
      </motion.span>
    </button>
  );
}

export function Room({
  ownedItems,
  equipped,
  completedDreams,
}: {
  ownedItems: string[];
  equipped: Extra[];
  completedDreams: DreamId[];
}) {
  function place(id: keyof typeof reactions) {
    return (
      (ownedItems.includes(id) || completedDreams.some((d) => d === id)) && (
        <Decoration id={id} />
      )
    );
  }
  return (
    <>
      {!equipped.includes("decor_rug") && <div className="rug absolute rounded-[100%]" />}
      <div className="trophies">
        {dreamIds.filter(id => completedDreams.includes(id)).map(id =>
          <span key={id} role="img" aria-label={dreamNames[id]}><DreamIcon id={id} /></span>
        )}
      </div>
      <div className="room-window">
        <svg viewBox="0 0 320 270" preserveAspectRatio="none" aria-hidden>
          <defs>
            <linearGradient id="sky" x2="0" y2="1">
              <stop stopColor="#66cbef" />
              <stop offset="1" stopColor="#e3ffff" />
            </linearGradient>
          </defs>
          <rect x="18" y="12" width="284" height="243" rx="35" fill="#ae5d35" />
          <rect
            x="28"
            y="21"
            width="264"
            height="223"
            rx="25"
            fill="url(#sky)"
          />
          <circle cx="210" cy="73" r="34" fill="#fff69b" />
          <path
            fill="white"
            d="M48 102Q42 78 71 80Q94 29 120 78Q153 68 156 102Z M181 118Q180 108 196 106Q218 76 236 103Q260 100 261 118Z"
          />
          <path fill="#91d686" d="M28 193Q100 94 292 179V245H28Z" />
          <path fill="#5abc88" d="M28 214Q150 141 292 162V247H28Z" />
          <path fill="#a4de70" d="M28 212Q193 175 292 210V247H28Z" />
          <path stroke="#fff4d2" strokeWidth="9" d="M160 23V244M30 61H290" />
          {[false, true].map((mirror) => (
            <g
              key={String(mirror)}
              transform={mirror ? "translate(320 0) scale(-1 1)" : ""}
            >
              <path
                fill="#218e88"
                d="M7 17H100Q97 82 41 123L52 236Q24 247 6 237Z"
              />
              <path fill="#51bcac" d="M7 18H65Q63 90 26 122L32 239H7Z" />
              <path stroke="#ffbf49" strokeWidth="15" d="M5 124H45" />
            </g>
          ))}
          <rect y="5" width="320" height="15" rx="7" fill="#aa5c36" />
          <rect y="240" width="320" height="24" rx="10" fill="#d27c43" />
          <rect y="240" width="320" height="10" rx="5" fill="#ffc57b" />
        </svg>
        {place("dream_treehouse")}
        {place("dream_swing")}
      </div>
      <div className="room-cabinet">
        <svg viewBox="0 0 240 190" preserveAspectRatio="none" aria-hidden>
          <ellipse
            cx="120"
            cy="180"
            rx="119"
            ry="9"
            opacity=".16"
            fill="#753d28"
          />
          <path
            stroke="#8b4e33"
            strokeWidth="15"
            strokeLinecap="round"
            d="M29 157L25 178M211 157L215 178"
          />
          <rect x="12" y="90" width="216" height="80" rx="12" fill="#b65d34" />
          <rect x="4" y="84" width="232" height="22" rx="9" fill="#ef9e55" />
          <rect x="4" y="84" width="232" height="9" rx="5" fill="#ffd188" />
          {[22, 124].map((x) => (
            <g key={x}>
              <rect
                x={x}
                y="112"
                width="94"
                height="48"
                rx="8"
                fill="#f4ac61"
              />
              <circle cx={x + 47} cy="136" r="9" fill="#a75730" />
              <circle cx={x + 47} cy="133" r="7" fill="#ffda88" />
            </g>
          ))}
          {!equipped.includes("decor_flower") && <g transform="translate(6 -5) scale(.88 .8)">
            <path
              fill="#399775"
              d="M61 82Q-20 22 19 24Q49 23 55 58Q41 -5 68 9Q88 15 70 59Q102 5 112 29Q120 49 61 82"
            />
            <path fill="#ee7151" d="M26 65H98L88 105Q64 116 36 105Z" />
            <path stroke="#ffd187" strokeWidth="8" d="M30 77H95" />
          </g>}
          <rect x="131" y="30" width="21" height="54" rx="4" fill="#e96755" />
          <rect x="152" y="17" width="22" height="67" rx="4" fill="#439baf" />
          <rect
            x="176"
            y="23"
            width="20"
            height="61"
            rx="4"
            fill="#fdb628"
            transform="rotate(-14 176 23)"
          />
          <path
            stroke="#fff6bf"
            strokeWidth="5"
            d="M134 40H149M155 30H171M155 69H171"
          />
        </svg>
      </div>
      <div className="room-shelf">
        <svg viewBox="0 0 240 104" preserveAspectRatio="none" aria-hidden>
          <rect
            x="136"
            y="6"
            width="88"
            height="78"
            rx="9"
            stroke="#b46b44"
            strokeWidth="6"
            fill="#fff5d5"
          />
          <circle cx="197" cy="29" r="12" fill="#ffbd45" />
          <path fill="#69af91" d="M143 76L169 35 190 59 202 48 218 76Z" />
          <path stroke="#965332" strokeWidth="14" d="M27 90V104M210 90V104" />
          <rect y="83" width="240" height="13" rx="6" fill="#b2633b" />
          <rect y="81" width="240" height="7" rx="4" fill="#ffc479" />
        </svg>
        {place("want_helicopter")}
      </div>
      {equipped.filter(id => id.startsWith("decor_")).map(id =>
        <span className={`interior ${id}`} role="img" aria-label={itemNames[id]} key={id}>
          <ItemIcon id={id} stretch={id === "decor_rug" || id === "decor_flags"} />
        </span>
      )}
      {place("want_lights")}
      {place("need_umbrella")}
      {place("dream_scooter")}
      {place("want_ball")}
      {place("want_car")}
    </>
  );
}
