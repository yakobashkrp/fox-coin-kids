import { useId } from "react";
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
          <circle cx={x} cy="126" r="19" fill="#51404a" />
          <path d={`M${x-14} 124q2 -13 17 -13`} stroke="#94818b" strokeWidth="3" fill="none" />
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
      <g className="swing-seat">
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
      </g>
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
      <path className="snow-cap" display="none" d="M39 51L79 18L120 51" fill="none" stroke="white" strokeWidth="10" />
      <g transform="translate(79 3)">
        <path stroke="#93402b" strokeWidth="4" d="M0 0V19" />
        <path className="house-flag" fill="#f5476e" stroke="white" strokeWidth="2" d="M0 0H31L24 7L31 14H0Z" />
      </g>
      <rect x="54" y="67" width="22" height="32" rx="6" fill="#924535" />
      <circle cx="70" cy="83" r="3" fill="#ffe960" />
      <circle
        className="house-window"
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

function Bike() {
  return (
    <g fill="none" stroke="#58404a" strokeWidth="4">
      {[36, 124].map(x => (
        <g key={x} transform={`translate(${x} 110)`}>
          <g className="bike-wheel">
            <circle r="30" strokeWidth="9" fill="#ecffff" fillOpacity=".55" />
            <circle r="26" stroke="#fff9cf" strokeWidth="3" />
            {[0, 30, 60, 90, 120, 150].map(a =>
              <path key={a} transform={`rotate(${a})`} d="M0 -24V24" stroke="#75afcc" strokeWidth="1.7" />
            )}
            <path d="M-27 -13Q-20 -27 -7 -29" stroke="#a48c8c" strokeWidth="3" />
            <circle cx="17" cy="-10" r="4" fill="#ffbe22" stroke="none" />
          </g>
        </g>
      ))}
      <g className="dream-detail">
        <path d="M36 110L59 70Q83 89 111 69L77 110H36M77 110L50 49M124 110L101 38" strokeWidth="10" />
        <path d="M36 110L59 70Q83 89 111 69L77 110H36M77 110L50 49M124 110L101 38" stroke="#ff505c" strokeWidth="6" />
        <path d="M110 57L120 91M55 56L66 82" stroke="#ffe0a2" strokeWidth="2" />
        <path d="M65 72Q84 83 102 72M47 109H65" stroke="#ffc671" strokeWidth="3" />
        <path d="M38 42Q30 43 37 53Q44 59 65 50Q70 43 57 43Z" fill="#2fcbb9" />
        <path d="M40 46H50" stroke="#aeffdd" strokeWidth="3" />
        <path d="M106 49Q109 31 97 31H87" strokeWidth="7" />
        <path d="M84 31H94" stroke="#18b7ba" strokeWidth="9" />
        <circle cx="36" cy="110" r="5" fill="#ffce32" />
        <circle cx="124" cy="110" r="5" fill="#ffce32" />
        <circle cx="77" cy="110" r="12" fill="#ffcc39" />
        <circle cx="77" cy="110" r="6" fill="#ffefaf" stroke="#dc9449" strokeWidth="2" />
        <path d="M77 110L85 125H95" strokeWidth="5" />
      </g>
      <g className="dream-trim">
        <path d="M113 42H148L143 65Q129 72 118 65Z" fill="#ffb736" />
        <path fill="#d9853e" stroke="none" d="M139 45H145L141 64L133 66Z" />
        <path d="M117 49H145M120 58H142M127 47V63M136 47V63" stroke="#fff19c" strokeWidth="3" />
        <path d="M115 33Q120 21 125 33Z" fill="#ffce32" strokeWidth="3" />
        <path d="M118 35H107" />
        <path d="M130 37Q114 26 125 22Q130 18 132 26Q139 16 144 24Q148 30 130 37Z" fill="#ff6489" strokeWidth="2" />
      </g>
    </g>
  );
}

function Rocket() {
  return (
    <g stroke="#62414c" strokeWidth="4">
      <path d="M23 144L31 131H129L137 144Z" fill="#568da4" />
      <path d="M36 136H124" stroke="#9cf6ff" />
      <g className="rocket-smoke" opacity="0" fill="#fff" stroke="none">
        {[40, 55, 75, 96, 119].map(x => <circle key={x} cx={x} cy={132 - x % 11} r={9 + x % 7} />)}
      </g>
      <g className="rocket-body">
        <g className="rocket-fire" opacity="0" stroke="none">
          <path d="M64 118Q60 137 80 157Q100 137 96 118Z" fill="#ff7045" />
          <path d="M72 119L80 145 88 119Z" fill="#ffed4e" />
        </g>
        <path d="M65 106H95L101 124H59Z" fill="#6489be" />
        <path d="M58 72Q24 85 33 131L65 105M102 72Q136 85 127 131L95 105" fill="#eb5956" />
        <path d="M54 84Q41 95 40 107M107 84L115 93" stroke="#ffad89" fill="none" />
        <path d="M57 110Q35 46 80 7Q125 46 103 110Z" fill="#fff9e6" />
        <g className="dream-detail">
          <path d="M87 21Q107 62 88 108H101Q117 59 87 21" fill="#afd9dc" stroke="none" />
          <path d="M56 40Q64 20 80 7Q96 20 104 40Q79 33 56 40Z" fill="#f35f54" />
          <path d="M69 29L78 19" stroke="#ffb28d" />
          <circle cx="80" cy="66" r="21" fill="#ffbd31" />
          <path d="M65 56Q72 45 85 49" stroke="#ffed99" fill="none" strokeWidth="3" />
          <circle cx="80" cy="66" r="15" fill="#219cdb" />
          <path d="M68 68Q68 54 82 54Q96 54 90 64Z" fill="#66edf1" stroke="none" />
          <path d="M58 48Q52 72 61 88" stroke="#fff" strokeWidth="5" fill="none" />
          <path d="M72 64L78 59" stroke="white" />
        </g>
        <g className="dream-trim">
          <rect x="54" y="96" width="52" height="15" rx="7" fill="#8466a5" />
          {[66, 80, 94].map(x => <circle className="rocket-light" key={x} cx={x} cy="103" r="4" fill="#fff164" stroke="none" />)}
        </g>
      </g>
    </g>
  );
}

function Castle() {
  return (
    <g stroke="#713d79" strokeWidth="3.5">
      {[80, 33, 127].map(x => (
        <g key={x} transform={`translate(${x} ${x === 80 ? 5 : 34})`}>
          <path d="M0 25V1" />
          <path className="castle-flag" fill="#ff466a" strokeWidth="2" d="M0 1Q9 -2 16 2L28 1 22 8 28 14Q20 17 12 13L0 14Z" />
          <path fill="#ffdb98" d="M-19 52H19V108H-19Z" />
          <path fill="#ef9978" stroke="none" d="M6 57H17V106H6Z" />
          <path fill="#9362e9" d="M-28 56Q-10 38 0 19Q10 38 28 56Z" />
          <path fill="#5b4ac4" stroke="none" d="M0 24L7 54H23Z" />
          <path className="snow-cap" display="none" d="M-22 50L0 20L22 50" fill="none" stroke="white" strokeWidth="8" />
          <path d="M-15 49L-5 36" stroke="#ffd6ff" />
          <g className="dream-detail">
            <rect x="-26" y="55" width="52" height="8" rx="4" fill="#ffad41" />
            <path className="castle-window" d="M-6 85V74Q0 62 6 74V85Z" fill="#5b4083" />
            <path d="M-2 80V75" stroke="#fff277" />
            <path d="M-16 91H-10M10 98H15" stroke="#dd8267" />
          </g>
        </g>
      ))}
      <path fill="#ffac77" d="M46 142V92H59V102H73V92H87V102H101V92H114V142Z" />
      <g className="dream-detail">
        <path fill="#654082" stroke="#fff2b4" strokeWidth="5" d="M64 142V126A16 16 0 0 1 96 126V142" />
        <path d="M80 114V140" stroke="#ad73bc" />
        <circle cx="74" cy="130" r="2.6" fill="#ffcf30" stroke="none" />
      </g>
      <g className="dream-trim">
        <path d="M8 143Q3 130 16 131Q26 110 36 131Q52 124 53 143ZM108 143Q107 125 122 131Q135 111 144 131Q157 130 154 143Z" fill="#53cd96" />
        <path d="M19 136H22M132 133H135" stroke="#fcff90" strokeWidth="5" />
      </g>
    </g>
  );
}

const pictures = {
  dream_bike: Bike,
  dream_rocket: Rocket,
  dream_castle: Castle,
  dream_scooter: Scooter,
  dream_swing: Swing,
  dream_treehouse: Treehouse,
};
export function DreamIcon({ id }: { id: DreamId }) {
  const Picture = pictures[id];
  const shadow = useId();
  return (
    <svg
      aria-hidden
      viewBox="0 0 160 160"
      width="100%"
      height="100%"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <radialGradient id={shadow}>
          <stop stopColor="#783e2d" stopOpacity=".34" />
          <stop offset="1" stopColor="#783e2d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="80" cy="143" rx="79" ry="11" fill={`url(#${shadow})`} />
      <Picture />
    </svg>
  );
}
