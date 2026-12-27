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
    <circle r="7" fill="#ffb02f" />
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
    <circle cx="-10" r="4" fill="#ffe7c6" />
  </>;
}

export function SeasonTree({ season }: { season: WarmSeason }) {
  const [shade, mid, light] = {
    spring: ["#c75076", "#fa8ca4", "#ffc8ce"],
    summer: ["#18845c", "#51ba58", "#99df55"],
    autumn: ["#be482e", "#ef7d26", "#ffca40"],
  }[season];
  return (
    <svg viewBox="0 0 300 320" width="100%" height="100%" aria-hidden>
      <ellipse cx="150" cy="305" rx="106" ry="12" fill="#433165" opacity=".19" />
      <path d="M132 212H168L176 287L205 303H95L125 286Z" fill="#88432e" />
      <path d="M143 217L139 285L123 298" stroke="#c5723e" strokeWidth="9" fill="none" />
      <g className="canopy">
        {[[85,166,67],[213,164,67],[150,176,75],[84,99,57],[215,102,57],[150,72,64]].map(([x,y,r],i) =>
          <g key={i}>
            <circle cx={x} cy={y} r={r} fill={shade} />
            <circle cx={x} cy={y-6} r={r-5} fill={mid} />
            <path d={`M${x-r*.74} ${y-10}q5 -52 66 -41q-35 4 -39 31l-9 -8Z`} fill={light} />
          </g>
        )}
        <path d="M150 254V130M150 223Q92 216 78 162M150 208Q210 197 227 136M150 165L116 125"
          fill="none" stroke="#88432e" strokeWidth="13" strokeLinecap="round" />
        {[[151,52],[79,90],[220,90],[52,161],[110,188],[189,152],[236,190]].map(([x,y],i) =>
          <g key={i} transform={`translate(${x} ${y})`}><Fruit season={season} /></g>
        )}
        {season === "spring" && <g transform="translate(144 113)">
          <rect x="-30" y="-12" width="60" height="55" rx="6" fill="#ffcb58" stroke="#aa5234" strokeWidth="4" />
          <path d="M-42 -9L0 -44L42 -9Z" fill="#36bcb2" stroke="#147575" strokeWidth="6" strokeLinejoin="round" />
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
