import { useId } from "react";
import type { Season } from "../../core/data/room";

export const treeNames = {
  winter: "Новогодняя ёлка", spring: "Дерево со скворечником",
  summer: "Яблоня", autumn: "Клён с фонариками",
};
type WarmSeason = Exclude<Season, "winter">;

function Blossom() {
  return <>
    {[0, 72, 144, 216, 288].map(angle => (
      <ellipse key={angle} transform={`rotate(${angle})`} cy="-10" rx="8" ry="10" fill="#fff6f6" />
    ))}
    <circle r="8" fill="#ffb02f" stroke="#f08c57" strokeWidth="2" />
    <circle cx="-2" cy="-3" r="3" fill="#fff3ba" />
  </>;
}

function Fruit({ season }: { season: WarmSeason }) {
  if (season === "spring") return <Blossom />;
  if (season === "autumn") return <>
    <path d="M0 -27V-12M-7 -13H7M-6 15H6M0 15V23" stroke="#95423a" strokeWidth="5" />
    <circle r="25" fill="#fff98d" opacity=".34" />
    <rect x="-13" y="-12" width="26" height="26" rx="9" fill="#fff288" stroke="#e55a28" strokeWidth="4" />
    <ellipse rx="5" ry="12" fill="#fffde0" />
  </>;
  return <>
    <path d="M0 -6Q-18 -19 -19 1Q-16 24 0 18Q16 24 19 1Q19 -19 0 -6" fill="#f43843" stroke="#b62e40" strokeWidth="3" />
    <path d="M0 -6L4 -19" stroke="#763935" strokeWidth="5" />
    <path d="M2 -12Q7 -27 21 -21Q17 -9 2 -12" fill="#d7fc75" />
    <path d="M-13 9Q2 19 15 5Q9 23 -6 16Z" fill="#b94342" />
    <circle cx="-10" r="4" fill="#ffe7c6" />
  </>;
}

export function SeasonTree({ season }: { season: WarmSeason }) {
  const foliage = useId();
  const [shade, mid, light] = {
    spring: ["#c75076", "#fa8ca4", "#ffc8ce"],
    summer: ["#18845c", "#51ba58", "#99df55"],
    autumn: ["#be482e", "#ef7d26", "#ffca40"],
  }[season];
  return (
    <svg viewBox="0 0 300 320" width="100%" height="100%" aria-hidden>
      <defs>
        <radialGradient id={foliage} cx=".32" cy=".24" r=".81">
          <stop stopColor={light} />
          <stop offset=".58" stopColor={mid} />
          <stop offset="1" stopColor={shade} />
        </radialGradient>
      </defs>
      <ellipse cx="150" cy="305" rx="98" ry="12" fill="#81402c" opacity=".11" />
      <ellipse cx="150" cy="303" rx="70" ry="7" fill="#81402c" opacity=".21" />
      <path d="M132 212H168L176 287L205 303H95L125 286Z" fill="#88432e" />
      <path d="M143 217L139 285L123 298" stroke="#c5723e" strokeWidth="9" fill="none" />
      <path d="M157 253Q151 284 169 296M133 262L131 282" fill="none" stroke="#ae603c" strokeWidth="5" strokeLinecap="round" />
      <g className="canopy">
        {[[85,166,67],[213,164,67],[150,176,75],[84,99,57],[215,102,57],[150,72,64]].map(([x,y,r],i) =>
          <g key={i}>
            <circle cx={x} cy={y} r={r} fill={shade} />
            <circle cx={x} cy={y-6} r={r-5} fill={`url(#${foliage})`} />
            <g transform={`translate(${x} ${y})`} opacity=".74">
              <path d="M-40 12Q-28 -8 -9 11Q10 -15 33 2Q46 -4 49 9Q22 40 4 25Q-28 43 -40 12Z" fill={mid} />
              <path d="M-25 16Q-24 0 -7 7Q-12 17 -25 16M19 -10Q23 -27 36 -21Q35 -9 19 -10" fill={light} />
            </g>
            <path d={`M${x-r*.74} ${y-10}q5 -52 66 -41q-35 4 -39 31l-9 -8Z`} fill={light} />
          </g>
        )}
        <path d="M150 254V130M150 223Q92 216 78 162M150 208Q210 197 227 136M150 165L116 125"
          fill="none" stroke="#88432e" strokeWidth="13" strokeLinecap="round" />
        <path d="M147 239V179M107 202L94 190M178 195Q208 181 217 159" fill="none" stroke="#df9055" strokeWidth="4" strokeLinecap="round" />
        {[[69,129],[121,82],[171,114],[219,121],[89,218],[202,209],[179,67]].map(([x,y]) =>
          <g key={x} transform={`translate(${x} ${y})`}>
            <path fill={shade} d="M0 5Q-19 8 -22 -12Q-2 -13 0 5Q3 -18 25 -15Q20 9 0 5" />
            <path fill={light} d="M0 2Q-19 4 -22 -14Q-2 -16 0 2Q3 -21 25 -18Q20 3 0 2" />
          </g>)}
        {[[151,52],[79,90],[220,90],[52,161],[110,188],[189,152],[236,190]].map(([x,y],i) =>
          <g key={i} transform={`translate(${x} ${y})`}><Fruit season={season} /></g>
        )}
        {season === "spring" && <g transform="translate(144 113)">
          <rect x="-30" y="-12" width="60" height="55" rx="6" fill="#ffcb58" stroke="#aa5234" strokeWidth="4" />
          <path d="M-42 -9L0 -44L42 -9Z" fill="#36bcb2" stroke="#147575" strokeWidth="6" strokeLinejoin="round" />
          <path d="M-30 -12L0 -36L27 -14M-23 0V29" stroke="#fff1b7" strokeWidth="5" fill="none" strokeLinecap="round" />
          <circle cy="11" r="13" fill="#743844" />
          <path d="M-9 31H9" stroke="#b06532" strokeWidth="6" strokeLinecap="round" />
        </g>}
        {season === "autumn" && [[113,94],[195,60],[152,110],[84,135],[169,204]].map(([x,y],i) =>
          <path key={i} transform={`translate(${x} ${y}) rotate(${i*31})`} fill={light}
            d="M0 -22L7 -7L18 -12L14 0L22 3L4 13L0 21L-4 13L-22 3L-14 0L-18 -12L-7 -7Z" />
        )}
      </g>
    </svg>
  );
}
