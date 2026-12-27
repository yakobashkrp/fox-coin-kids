import { useEffect, useRef, useState } from "react";
import { ItemIcon, Star } from "../../components/ui/ItemIcon";
import { DreamIcon } from "../../components/ui/DreamIcon";
import { audio } from "../../core/audio";
import { SeasonTree, treeNames } from "../../components/ui/SeasonTree";
import type { Season } from "../../core/data/room";
import { Weather, useRoomTime } from "./Weather";
import { Fir, Snow } from "../../components/ui/Fir";
import { playFestive, playSfx } from "../../core/audio/sfx";
import {
  itemNames, dreamNames, type DreamId, type Extra,
} from "../../core/data/catalog";
import "./room.css";
import type { TreeDecoration } from "../../core/data/types";

type RoomToy = "want_ball" | "want_car" | "want_helicopter" | "need_umbrella";

function useSceneEffect(duration: number) {
  const [playing, setPlaying] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  function start() {
    if (timer.current) return false;
    setPlaying(true);
    timer.current = window.setTimeout(() => {
      setPlaying(false);
      timer.current = 0;
    }, duration);
    return true;
  }
  return { playing, start };
}

function RoomSpot({ id, decorations, season = "winter" }: {
  id: DreamId | RoomToy | "tree"; decorations?: TreeDecoration[]; season?: Season;
}) {
  const { playing, start } = useSceneEffect(1500);
  function play() {
    if (!start()) return;
    if (id === "tree" && season !== "winter") {
      playSfx("tap");
      audio.speak(`tree_${season}`);
      return;
    }
    if (id === "tree") playFestive("tree");
    else if (id === "dream_bike") playSfx("bell");
    else if (id === "dream_rocket" || id === "dream_castle")
      playFestive(id === "dream_rocket" ? "rocket" : "castle");
    else playSfx("tap");
    audio.speak(`${id}_play`);
  }
  const toy = id === "want_ball" || id === "want_car" || id === "want_helicopter" || id === "need_umbrella";
  const label = id === "tree" ? treeNames[season] : toy ? itemNames[id] : dreamNames[id];
  return (
    <button className={`dream-spot focus:outline-none ${id}`} aria-label={label} onClick={play} data-playing={playing}>
      {id === "tree" ? season !== "winter" ? <SeasonTree season={season} /> : <>
        <Fir decorations={decorations} />
        {playing && <Snow />}
      </> : toy ? <ItemIcon id={id} /> : <DreamIcon id={id} />}
      {playing && id === "need_umbrella" && (
        <svg className="raindrops" viewBox="0 0 120 110" aria-hidden>
          {[12, 32, 86, 108].map((x, i) => (
            <path key={x} style={{ animationDelay: i * .12 + "s" }}
              d={`M${x} 10q-12 17 0 17t0-17`} fill="#35baff" stroke="white" strokeWidth="2" />
          ))}
        </svg>
      )}
      {playing && id === "dream_bike" && (
        <svg className="joy-star" viewBox="0 0 100 100" aria-hidden><Star /></svg>
      )}
      {playing && id === "dream_castle" && (
        <svg className="fireworks" viewBox="0 0 160 100" aria-hidden>
          {[33, 80, 127].map((x, i) => (
            <g key={x} transform={`translate(${x} ${i === 1 ? 32 : 55})`}>
              <g className="burst" style={{ animationDelay: i * 0.19 + "s" }}>
                {Array.from({ length: 12 }, (_, j) => (
                  <path key={j} transform={`rotate(${30 * j})`} d="M0 11V23M0 30v1"
                    stroke={["#ff3976", "#fff564", "#8352ff", "white"][(j+i)%4]} strokeWidth="4" strokeLinecap="round" />
                ))}
              </g>
            </g>
          ))}
        </svg>
      )}
    </button>
  );
}

function Garland({ lights, flags }: { lights: boolean; flags: boolean }) {
  if (!lights && !flags) return null;
  return (
    <div className="garland" role="img"
      aria-label={flags ? itemNames.decor_flags : itemNames.want_lights}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M0 0Q50 120 100 0" fill="none" stroke="#8c5274" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </svg>
      {Array.from({ length: 13 }, (_, i) => {
        const t = (i + 1) / 14;
        const star = lights && (!flags || i % 2 === 0);
        const id = star ? "want_lights" : "decor_flags";
        return (
          <span key={i} className={star ? "decoration want_lights" : "interior decor_flags"}
            style={{ left: t * 100 + "%", top: 240 * t * (1 - t) + "%" }}>
            <svg viewBox="0 0 100 100">
              <g data-item={id}>
                {star ? <Star /> : <path fill={["#ff6074", "#21b9ad", "#8657db"][i%3]} d="M6 0H94L50 100Z" />}
              </g>
            </svg>
          </span>
        );
      })}
    </div>
  );
}

export function Room({
  treeDecorations,
  ownedItems,
  equipped,
  completedDreams,
}: {
  treeDecorations: TreeDecoration[];
  ownedItems: string[];
  equipped: Extra[];
  completedDreams: DreamId[];
}) {
  const { season, evening } = useRoomTime();
  const magic = useSceneEffect(2200);
  const hasPanorama = completedDreams.some(id =>
    id === "dream_castle" || id === "dream_treehouse" || id === "dream_swing");
  function toy(id: RoomToy) {
    return ownedItems.includes(id) && <RoomSpot id={id} />;
  }
  function place(id: Extra) {
    if (!equipped.includes(id)) return null;
    return (
      <span className={`interior ${id}`} role="img" aria-label={itemNames[id]}>
        <ItemIcon id={id} stretch={id === "decor_rug"} />
      </span>
    );
  }
  function dream(id: DreamId) {
    return completedDreams.includes(id) && <RoomSpot id={id} />;
  }
  return (
    <>
      {evening && <div className="dusk" aria-hidden />}
      <Garland lights={evening || ownedItems.includes("want_lights")} flags={equipped.includes("decor_flags")} />
      {place("decor_rug") || <div className="rug absolute rounded-[100%]" />}
      <div className="room-window" data-season={season} data-evening={evening}>
        <svg viewBox="0 0 320 270" preserveAspectRatio="none" aria-hidden>
          <defs>
            <clipPath id="glass"><rect x="28" y="21" width="264" height="223" rx="25" /></clipPath>
            <linearGradient id="sky" x2="0" y2="1">
              <stop stopColor={evening ? "#151b59" : "#66cbef"} />
              <stop offset="1" stopColor={evening ? "#5963b3" : "#e3ffff"} />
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
          <Weather season={season} evening={evening} magic={magic.playing} />
          {!hasPanorama && (
            <path stroke="#fff4d2" strokeWidth="9" d="M160 23V244M30 61H290" />
          )}
          {[false, true].map((mirror) => (
            <g
              key={String(mirror)}
              transform={mirror ? "translate(320 0) scale(-.64 1)" : "scale(.64 1)"}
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
        <button className="sky-button focus:outline-none" aria-label="Чудо в окне"
          data-panorama={hasPanorama}
          onClick={() => {
            if (magic.start()) audio.speak(`window_${season}`);
          }}>
          <svg className="sky-cloud" viewBox="0 0 64 64" aria-hidden>
            <path d="M15 51C-2 51 0 26 14 26C15 4 48 4 48 25C66 23 66 51 50 51Z"
              fill="#fffdf3" stroke="#70b9db" strokeWidth="4" />
            <path d="M23 30V33M40 30V33M28 38Q32 42 36 38" fill="none"
              stroke="#376389" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </button>
        <div className="panorama">
          {dream("dream_treehouse")}
          {dream("dream_castle")}
          {dream("dream_swing")}
        </div>
      </div>
      <div className="room-cabinet">
        <svg viewBox="0 0 240 190" preserveAspectRatio="xMidYMid meet" aria-hidden>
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
          {!equipped.includes("decor_flower") && <g transform="translate(10 -3) scale(.8)">
            <path
              fill="#399775"
              d="M61 82Q-20 22 19 24Q49 23 55 58Q41 -5 68 9Q88 15 70 59Q102 5 112 29Q120 49 61 82"
            />
            <path fill="#ee7151" d="M26 65H98L88 105Q64 116 36 105Z" />
            <path stroke="#ffd187" strokeWidth="8" d="M30 77H95" />
          </g>}
          {!equipped.includes("decor_lamp") && (
            <>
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
            </>
          )}
        </svg>
        {place("decor_flower")}
        {place("decor_lamp")}
      </div>
      <div className="room-shelf">
        <svg viewBox="0 0 240 104" preserveAspectRatio="none" aria-hidden>
          {!equipped.includes("decor_picture") && (
            <>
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
            </>
          )}
          <path stroke="#965332" strokeWidth="14" d="M27 90V104M210 90V104" />
          <rect y="83" width="240" height="13" rx="6" fill="#b2633b" />
          <rect y="81" width="240" height="7" rx="4" fill="#ffc479" />
        </svg>
        {toy("want_helicopter")}
        {place("decor_picture")}
      </div>
      {toy("need_umbrella")}
      <RoomSpot key={season} id="tree" season={season} decorations={treeDecorations} />
      {dream("dream_bike")}
      <div className="play-row">
        {dream("dream_scooter")}
        {toy("want_ball")}
        {toy("want_car")}
      </div>
      {dream("dream_rocket")}
    </>
  );
}
