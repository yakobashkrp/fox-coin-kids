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
        <path d="M0 0Q50 120 100 0" fill="none" stroke="#ab785d" strokeWidth="2" vectorEffect="non-scaling-stroke" />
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
                {star ? <Star /> : <>
                  <path fill={["#e98171", "#56b6a6", "#a48ac9"][i%3]} d="M6 0H94L54 91Q50 99 46 91Z" />
                  <path stroke="#fff4d5" strokeWidth="5" strokeLinecap="round" d="M22 14H78" />
                </>}
              </g>
            </svg>
          </span>
        );
      })}
    </div>
  );
}

function Lamp({ evening }: { evening: boolean }) {
  const [lit, setLit] = useState(evening);
  return <button className="room-lamp focus:outline-none" aria-label={itemNames.decor_lamp}
    aria-pressed={lit} onClick={() => { setLit(value => !value); playSfx("tap"); }}>
    <span className="interior decor_lamp"><ItemIcon id="decor_lamp" /></span>
  </button>;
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
  const active = (id: Extra) => ownedItems.includes(id) && equipped.includes(id);
  function place(id: "decor_rug" | "decor_flower") {
    if (!active(id)) return null;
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
      <div className="room-floor">
        {place("decor_rug") || <div className="rug absolute rounded-[100%]" />}
      </div>
      {evening && <div className="dusk" aria-hidden />}
      <Garland lights={ownedItems.includes("want_lights")} flags={active("decor_flags")} />
      {active("decor_picture") && (
        <div className="room-wall">
          <span className="interior decor_picture" role="img" aria-label={itemNames.decor_picture}>
            <ItemIcon id="decor_picture" />
          </span>
        </div>
      )}
      <div className="room-window" data-season={season} data-evening={evening}>
        <svg viewBox="0 0 320 270" preserveAspectRatio="none" aria-hidden>
          <defs>
            <clipPath id="glass"><rect x="28" y="21" width="264" height="223" rx="25" /></clipPath>
            <linearGradient id="sky" x2="0" y2="1">
              <stop stopColor={evening ? "#252d68" : "#8ad4eb"} />
              <stop offset="1" stopColor={evening ? "#5963b3" : "#e3ffff"} />
            </linearGradient>
          </defs>
          <rect x="15" y="10" width="290" height="245" rx="34" fill="#b87950" />
          <rect x="20" y="14" width="280" height="236" rx="30" fill="#fff0cc" />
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
            <path stroke="#fff4d8" strokeWidth="8" d="M160 21V244M28 119H292" />
          )}
          {[false, true].map((mirror) => (
            <g
              key={String(mirror)}
              transform={mirror ? "translate(320 0) scale(-.64 1)" : "scale(.64 1)"}
            >
              <path
                fill="#458f89"
                d="M7 17H100Q97 82 41 123Q57 170 52 236Q24 247 6 237Z"
              />
              <path fill="#72c1b2" d="M7 18H72Q63 90 26 122Q40 183 32 239H7Z" />
              <path fill="none" stroke="#abe2cb" strokeWidth="7" strokeLinecap="round" d="M42 25Q39 63 25 94M21 148Q26 191 20 224" />
              <rect x="2" y="116" width="47" height="16" rx="7" fill="#ffce76" />
              <path stroke="#ffecb9" strokeWidth="4" d="M8 120H42" />
            </g>
          ))}
          <rect y="5" width="320" height="15" rx="7" fill="#ae704a" />
          <rect y="5" width="320" height="6" rx="3" fill="#e6ab72" />
          <rect y="240" width="320" height="24" rx="10" fill="#bb7950" />
          <rect y="240" width="320" height="12" rx="6" fill="#ffd198" />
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
            stroke="#965f43"
            strokeWidth="15"
            strokeLinecap="round"
            d="M29 157L25 178M211 157L215 178"
          />
          <rect x="12" y="90" width="216" height="80" rx="12" fill="#ad6946" />
          <rect x="4" y="84" width="232" height="22" rx="9" fill="#c88353" />
          <rect x="4" y="84" width="232" height="10" rx="5" fill="#ffd198" />
          {[22, 124].map((x) => (
            <g key={x}>
              <rect
                x={x}
                y="112"
                width="94"
                height="48"
                rx="8"
                fill="#edac71"
              />
              <path d={`M${x + 9} 116h76`} stroke="#ffd19a" strokeWidth="4" strokeLinecap="round" />
              <circle cx={x + 47} cy="136" r="10" fill="#ac6542" />
              <circle cx={x + 47} cy="133" r="8" fill="#ffe1a0" />
            </g>
          ))}
          {!active("decor_lamp") && (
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
        <div className="cabinet-top">
          {place("decor_flower")}
          {active("decor_lamp") && <Lamp key={String(evening)} evening={evening} />}
        </div>
      </div>
      <div className="room-shelf">
        <svg viewBox="0 0 240 104" preserveAspectRatio="none" aria-hidden>
          <path fill="#965f43" d="M22 90H55L31 104H22ZM218 90H185L209 104H218Z" />
          <rect y="83" width="240" height="13" rx="6" fill="#bb7950" />
          <rect y="81" width="240" height="7" rx="4" fill="#ffd198" />
        </svg>
        {toy("want_helicopter")}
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
