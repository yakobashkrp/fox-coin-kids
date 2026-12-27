import type { DreamId } from "../../core/data/catalog";

function Scooter() {
  return (
    <>
      <path
        d="M13 116Q26 92 48 115"
        stroke="#e34d4a"
        strokeWidth="9"
        fill="none"
      />
      {[31, 128].map((x) => (
        <g key={x}>
          <circle cx={x} cy="126" r="19" fill="#34395a" />
          <circle cx={x} cy="126" r="12" fill="#87eff0" />
          <circle cx={x} cy="126" r="6" fill="#1888ae" />
          <circle cx={x - 2} cy="124" r="3" fill="white" />
        </g>
      ))}
      <path
        d="M32 126H89Q99 126 105 113L117 89"
        stroke="#a32943"
        strokeWidth="13"
        fill="none"
      />
      <path
        d="M32 122H89Q99 122 104 110L116 87"
        stroke="#ff6758"
        strokeWidth="11"
        fill="none"
      />
      <path d="M47 116H89" stroke="#ffe670" strokeWidth="5" />
      <path d="M108 29L127 125" stroke="#386a9b" strokeWidth="12" />
      <path d="M107 29L125 124" stroke="#c9f4fa" strokeWidth="7" />
      <path d="M114 68L121 104" stroke="#db3547" strokeWidth="17" />
      <path d="M112 67L119 102" stroke="#ff7857" strokeWidth="9" />
      <path d="M85 35L132 22" stroke="#326688" strokeWidth="11" />
      <path d="M80 36L94 32M122 25L136 21" stroke="#0983a0" strokeWidth="16" />
      <path d="M80 33L93 29M122 22L135 18" stroke="#4ce1d5" strokeWidth="6" />
      <circle cx="107" cy="30" r="10" fill="#ffae28" />
      <circle cx="105" cy="27" r="5" fill="#ffef83" />
      <path d="M29 91H57M41 74H80M62 59H78" stroke="white" strokeWidth="7" />
    </>
  );
}

function Swing() {
  return (
    <>
      <path
        d="M41 31L57 132M119 31L104 132"
        stroke="#a65535"
        strokeWidth="13"
      />
      <path
        d="M40 33L18 140M119 33L142 140"
        stroke="#b96735"
        strokeWidth="16"
      />
      <path d="M37 33L16 135M116 33L138 135" stroke="#ffa84a" strokeWidth="9" />
      <path
        d="M24 112L16 140M136 112L142 140"
        stroke="#108d9c"
        strokeWidth="17"
      />
      <path d="M24 28H136" stroke="#ae5b32" strokeWidth="19" />
      <path d="M24 24H136" stroke="#ffc350" strokeWidth="13" />
      <path d="M27 22H132" stroke="#ffee91" strokeWidth="4" />
      {[58, 102].map((x) => (
        <g key={x}>
          <path d={`M${x} 30v78`} stroke="#705147" strokeWidth="6" />
          <path d={`M${x - 1} 30v78`} stroke="#fff09c" strokeWidth="3" />
          <rect x={x - 6} y="15" width="12" height="25" rx="5" fill="#159baa" />
          {[56, 72, 88].map((y) => (
            <circle
              key={y}
              cx={x}
              cy={y}
              r="5"
              fill={y === 72 ? "#ff7b46" : "#26bbac"}
            />
          ))}
        </g>
      ))}
      <path d="M49 103Q80 113 111 103V116Q80 129 49 116Z" fill="#c0334e" />
      <path
        d="M50 104Q80 114 110 104"
        stroke="#ff625d"
        strokeWidth="11"
        fill="none"
      />
      <path
        d="M53 102Q80 111 107 102"
        stroke="#ffb477"
        strokeWidth="4"
        fill="none"
      />
    </>
  );
}

function Treehouse() {
  return (
    <>
      <path
        d="M55 146Q81 125 63 84L25 62L31 49L74 67L100 35L135 50L99 95Q85 124 106 146"
        fill="#95512f"
      />
      <path
        d="M77 82Q93 120 72 143"
        stroke="#bf743e"
        strokeWidth="10"
        fill="none"
      />
      {[
        [36, 67, 29],
        [49, 42, 31],
        [81, 35, 31],
        [116, 44, 28],
        [128, 68, 25],
      ].map(([x, y, r]) => (
        <g key={x}>
          <circle cx={x} cy={y + 7} r={r} fill="#219367" />
          <circle cx={x} cy={y} r={r} fill="#69c546" />
          <ellipse cx={x - 6} cy={y - r / 2} rx="11" ry="6" fill="#a9e654" />
        </g>
      ))}
      <path
        d="M43 97V58L79 29L117 58V97"
        stroke="#9b4a29"
        strokeWidth="6"
        fill="#ffbb51"
      />
      <path d="M43 69H117M43 83H117" stroke="#e78738" strokeWidth="3" />
      <path
        d="M37 61L79 26L123 61"
        stroke="#ad3341"
        strokeWidth="16"
        fill="none"
      />
      <path
        d="M36 56L79 21L124 56"
        stroke="#ff5947"
        strokeWidth="13"
        fill="none"
      />
      <path
        d="M40 51L79 19L120 51"
        stroke="#ff9460"
        strokeWidth="5"
        fill="none"
      />
      <rect x="54" y="67" width="22" height="32" rx="6" fill="#924535" />
      <circle cx="70" cy="83" r="3" fill="#ffe960" />
      <circle
        cx="95"
        cy="72"
        r="12"
        stroke="#fff7c2"
        strokeWidth="5"
        fill="#209aa6"
      />
      <path d="M29 100H133" stroke="#98452c" strokeWidth="12" />
      <path d="M28 96H133" stroke="#ffa345" strokeWidth="8" />
      <path
        d="M45 100L30 145M65 100L50 145M42 110H60M38 122H57M33 135H53"
        stroke="#854126"
        strokeWidth="6"
      />
      <path d="M106 144q6-29 15-11 21-18 18 11" fill="#4abc60" />
    </>
  );
}

const pictures = {
  dream_bike: () => <g fill="none" strokeWidth="8">
    {[37,123].map(x => <circle key={x} cx={x} cy="110" r="30" stroke="#33456d" fill="#fff" fillOpacity=".55"/>)}
    <path stroke="#ed4553" d="M37 110L58 68H109L76 110H37M76 110L51 51M123 110L101 39"/>
    <path stroke="#354163" d="M39 50H63M98 39H117M76 110L85 122H94"/>
    <circle cx="76" cy="110" r="10" fill="#ffc633"/>
  </g>,
  dream_rocket: () => <g transform="rotate(24 80 80)">
    <path fill="#ff882c" d="M61 102Q51 127 80 156Q107 126 99 102Z"/>
    <path fill="#fff452" d="M69 103L80 140 91 103Z"/>
    <path fill="#ea3f53" d="M80 50Q25 72 30 128L80 97 130 128Q135 72 80 50"/>
    <path fill="#fff9e2" stroke="#5464ac" strokeWidth="5" d="M59 109Q37 47 80 6Q123 47 101 109Z"/>
    <path fill="#f84451" d="M58 39Q65 21 80 7Q94 20 102 39Z"/>
    <circle cx="80" cy="65" r="16" fill="#5dddfc" stroke="#4663aa" strokeWidth="6"/>
    <path stroke="white" strokeWidth="5" d="M72 64L78 58"/>
  </g>,
  dream_castle: () => <>
    <path fill="#ff5076" d="M78 8H119L108 17 119 26H82V45H78Z"/>
    {[80,33,127].map(x => <g key={x} transform={`translate(${x} ${x===80?30:57})`}>
      <path fill="#ffcc80" stroke="#c06842" strokeWidth="4" d="M-20 35H20V85H-20Z"/>
      <path fill="#8854cf" d="M-29 38L0 -3 29 38Z"/>
      <rect x="-6" y="46" width="12" height="21" rx="6" fill="#804878"/>
    </g>)}
    <path fill="#ff9964" d="M46 142V91H60V101H73V91H87V101H100V91H114V142Z"/>
    <path fill="#894771" d="M65 142V124A15 15 0 0 1 95 124V142Z"/>
  </>,
  dream_scooter: Scooter,
  dream_swing: Swing,
  dream_treehouse: Treehouse,
};
export function DreamIcon({ id }: { id: DreamId }) {
  const Picture = pictures[id];
  return (
    <svg
      aria-hidden
      viewBox="0 0 160 160"
      width="100%"
      height="100%"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="80" cy="143" rx="70" ry="9" fill="#326476" opacity=".18" />
      <Picture />
    </svg>
  );
}
