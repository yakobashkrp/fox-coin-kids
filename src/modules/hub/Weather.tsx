import { useEffect, useState } from "react";
import { eveningAt, seasonAt, type Season } from "../../core/data/room";
import { useGame } from "../../core/store";

export function useRoomTime() {
  const { seasonMode, timeOfDayMode } = useGame(s => s.settings);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer = 0;
    function refresh() {
      clearTimeout(timer);
      const date = new Date();
      setNow(date);
      timer = window.setTimeout(refresh, 60000 - date.getSeconds() * 1000 - date.getMilliseconds());
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  return { season: seasonAt(seasonMode, now), evening: eveningAt(timeOfDayMode, now) };
}

function Speck({ season }: { season: Season }) {
  switch (season) {
    case "winter": return <path d="M-6 0H6M-3 -5L3 5M-3 5L3 -5" stroke="white" strokeWidth="3" />;
    case "spring": return <path d="M0 6Q-14 -5 -3 -7L0 -4L4 -7Q12 0 0 6" fill="#ff8fb9" />;
    case "summer": return <g>
      <path d="M0 3C-20 -22 -17 15 0 6C17 15 20 -22 0 3" fill="#ff78ac" stroke="#b64b82" strokeWidth="2" />
      <path d="M0 -2V9" stroke="#642c61" strokeWidth="3" />
    </g>;
    case "autumn": return <path d="M-7 6Q-9 -8 8 -8Q9 9 -7 6" fill="#ff922d" stroke="#d45121" strokeWidth="2" />;
  }
}

export function Weather({ season, evening, magic }: { season: Season; evening: boolean; magic: boolean }) {
  const colors = {
    winter: ["#e7f8ff", "#addefa", "#fffaff"],
    spring: ["#bde88e", "#77c979", "#b6ec76"],
    summer: ["#80d458", "#32b478", "#95dc43"],
    autumn: ["#ffd267", "#e97437", "#ffad3b"],
  }[season];
  return <g clipPath="url(#glass)">
    {evening ? <>
      <path fill="#fff6bd" d="M222 40A34 34 0 1 0 244 96A40 40 0 0 1 222 40" />
      {[78,108,145,173,245,264,119,200].map((x,i) =>
        <path key={x} className="twinkle" style={{ animationDelay: -i*.41+"s" }}
          d={`M${x} ${30+i*37%96}l3 7 6 2 -6 2 -3 7 -3 -7 -6 -2 6 -2Z`} fill="#fffad1" />)}
    </> : <>
      <circle cx="210" cy="73" r="42" fill="#fff1a1" opacity=".44" />
      <circle cx="210" cy="73" r="33" fill="#ffdf56" stroke="#fff7ae" strokeWidth="5" />
      <path fill="white" d="M48 102Q42 78 71 80Q94 29 120 78Q153 68 156 102Z M181 118Q180 108 196 106Q218 76 236 103Q260 100 261 118Z" />
    </>}
    {magic && season === "summer" && <g className="rainbow">
      {["#ff676a","#ffa439","#fff951","#5beb9a","#62cbff","#a48aff"].map((stroke,i) =>
        <path key={stroke} d={`M58 ${148+i*8}a102 102 0 0 1 204 0`} fill="none" stroke={stroke} strokeWidth="9" />)}
    </g>}
    <g opacity={evening ? .61 : 1}>
      <path fill={colors[0]} d="M28 193Q100 94 292 179V245H28Z" />
      <path fill={colors[1]} d="M28 214Q150 141 292 162V247H28Z" />
      {season === "autumn" && [55,83,245,269].map((x,i) => <g key={x}>
        <ellipse cx={x} cy={149-i%2*19} rx="19" ry="35" fill={i%2 ? "#ff952b" : "#cf4826"} />
        <path d={`M${x} 144V215`} stroke="#8c4225" strokeWidth="5" />
      </g>)}
      <path fill={colors[2]} d="M28 212Q193 175 292 210V247H28Z" />
      {season === "autumn" && [53,76].map((x,i) => <g key={x} transform={`translate(${x} 232) scale(${1-i*.35})`}>
        <rect x="-5" y="-18" width="10" height="19" rx="4" fill="#fff2d7" />
        <path d="M-16 -12Q0 -46 16 -12Z" fill="#d64032" />
        <circle cy="-20" r="3" fill="white" />
      </g>)}
    </g>
    {season === "spring" && <>
      <path d="M30 150Q76 137 93 89M64 130L60 99" fill="none" stroke="#934836" strokeWidth="6" />
      {[[60,99],[78,112],[93,89],[51,140]].map(([x,y]) =>
        <circle key={x} cx={x} cy={y} r="8" fill="#ffe677" stroke="#ffa1bc" strokeWidth="9" />)}
    </>}
    {Array.from({ length: season === "summer" ? 3 : 10 }, (_,i) =>
      <g key={i} transform={`translate(${50+i*79%221} ${season === "summer" ? 90+i*25 : 12})`}>
        <g className={season === "summer" ? "flutter" : "drift"} style={{ animationDelay: -i*1.37+"s" }}>
          <Speck season={season} />
        </g>
      </g>)}
    {magic && season !== "summer" && Array.from({ length: 16 }, (_,i) =>
      <g key={i} transform={`translate(160 107) rotate(${i*22.5})`}>
        <g className="whirl" style={{ animationDelay: i*.025+"s" }}><Speck season={season} /></g>
      </g>)}
  </g>;
}
