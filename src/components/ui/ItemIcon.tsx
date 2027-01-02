import { useId } from "react";
import type { ItemId } from "../../core/data/catalog";

export function Star() {
  return (
    <g strokeLinejoin="round">
      <path
        fill="#ffce27"
        stroke="#e9871c"
        strokeWidth="6"
        d="M50 7 64 34 94 39 72 61 77 92 50 77 23 92 28 61 6 39 36 34Z"
      />
      <path fill="#fff59c" d="M50 15 55 39 16 43 39 38Z" />
    </g>
  );
}

function LampArt() {
  const halo = useId();
  return <>
    <defs>
      <radialGradient id={halo}>
        <stop stopColor="#fffde1" />
        <stop offset=".58" stopColor="#ffe781" stopOpacity=".78" />
        <stop offset="1" stopColor="#ffba52" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="60" cy="50" r="50" fill={`url(#${halo})`} />
    <ellipse cx="60" cy="101" rx="35" ry="5" fill="#84432c" opacity=".22" />
    <g stroke="#804841" strokeWidth="4">
      <rect x="54" y="52" width="12" height="43" rx="6" fill="#e99f57" />
      <path d="M29 98Q31 88 47 88Q37 68 60 68Q83 68 73 88Q89 88 91 98Q61 105 29 98Z" fill="#59b5ac" />
      <path d="M39 14Q60 8 81 14L104 61Q60 72 16 61Z" fill="#f2974f" />
    </g>
    <path d="M46 15Q60 12 74 15L86 62Q60 66 34 62Z" fill="#ffce6c" />
    <path d="M55 15H65L70 63H49Z" fill="#ffeda4" />
    <circle cx="60" cy="44" r="33" fill={`url(#${halo})`} />
    <path d="M20 58Q60 67 100 58M41 18Q60 14 79 18M50 80Q51 74 57 74M39 94H50" stroke="#fff1bc" strokeWidth="4" fill="none" />
    <path d="M83 67V78" stroke="#86503e" strokeWidth="3" />
    <ellipse cx="83" cy="79" rx="4" ry="5" fill="#d76a44" />
  </>;
}

const pictures = {
  wear_cap: <g stroke="#633e42" strokeWidth="4">
    <path fill="#438ed1" d="M9 69Q9 19 54 19T100 69Z"/>
    <path fill="#73cced" stroke="none" d="M14 61Q18 23 54 22Q36 32 39 61Z"/>
    <path fill="none" stroke="#dcf7ff" d="M23 45Q28 33 37 31"/>
    <path fill="#295184" d="M9 64Q54 58 99 64Q133 89 101 86Q51 72 9 76Z"/>
    <path fill="none" stroke="#84d6f5" strokeWidth="3" d="M15 68Q60 62 96 68L109 77"/>
    <ellipse cx="54" cy="18" rx="8" ry="5" fill="#ff7961"/>
    <path fill="#ffdd62" strokeWidth="2" d="M69 30l5 9 11 2-8 8 2 10-10-5-10 5 2-10-8-8 11-2Z"/>
  </g>,
  wear_glasses: <g stroke="#583649" strokeWidth="6">
    <path d="M49 54Q60 45 71 54M5 48H12M108 48H115" fill="none"/>
    {[30,90].map(x => <g key={x}>
      <circle cx={x} cy="55" r="20" fill="#87eaff" fillOpacity=".13"/>
      <path d={`M${x-19} 55a19 19 0 0 1 36-9`} fill="none" stroke="#bc86c6" strokeWidth="2.5"/>
      <path d={`M${x-14} 51q2-7 9-10`} stroke="white" fill="none" strokeWidth="3"/>
    </g>)}
  </g>,
  wear_bow: <g stroke="#853342" strokeWidth="4">
    <path fill="#d94260" d="M47 58L23 96 45 90 51 102 60 65 73 102 80 89 98 95 71 54Z"/>
    <path fill="#ff6681" d="M60 48Q4 -9 7 44T60 60Q115 99 113 44T60 48"/>
    <path fill="#cf3558" stroke="none" d="M60 56L22 42 30 61ZM60 56L98 42 90 61Z"/>
    <path stroke="#ffbfbb" fill="none" strokeWidth="6" d="M16 38Q15 19 34 32M86 32Q105 19 104 38"/>
    <circle cx="60" cy="52" r="15" fill="#ffba35"/>
    <circle cx="56" cy="47" r="5" fill="#fff5a9" stroke="none"/>
  </g>,
  wear_scarf: <g stroke="#89373a" strokeWidth="4">
    <path fill="#c93b48" d="M76 37L114 86 85 103 58 54Z"/>
    <path fill="#fb5955" d="M8 18Q60 44 112 18L110 57Q60 85 10 57Z"/>
    <path fill="none" stroke="#ffdf87" strokeWidth="7" d="M11 45Q60 71 109 45M82 88L102 76"/>
    <path fill="none" stroke="#ffafa0" d="M15 30Q53 49 103 31"/>
  </g>,
  wear_crown: <g stroke="#9b5325" strokeWidth="4">
    <path fill="#ffbf2e" d="M20 86L8 32 39 54 60 14 81 54 112 32 100 86Q60 98 20 86Z"/>
    <path fill="#ffec82" stroke="none" d="M16 42L38 58 27 76ZM44 57L60 27 55 54ZM86 57L105 42 94 72Z"/>
    <path stroke="#fff597" fill="none" strokeWidth="6" d="M25 77Q60 86 95 77"/>
    <path fill="#ef4862" d="M60 43L71 57 60 71 49 57Z"/>
    <circle cx="58" cy="54" r="3" stroke="none" fill="white"/>
    <g fill="#ffdc55"><circle cx="10" cy="31" r="7"/><circle cx="110" cy="31" r="7"/><circle cx="60" cy="14" r="8"/></g>
  </g>,
  decor_rug: <>
    <ellipse cx="60" cy="60" rx="59" ry="39" fill="#85432d" opacity=".22" />
    <ellipse cx="60" cy="56" rx="58" ry="39" fill="#935268" />
    <ellipse cx="60" cy="53" rx="57" ry="37" fill="#d87878" />
    <ellipse cx="60" cy="53" rx="54" ry="34" fill="none" stroke="#ffdbaa" strokeDasharray="1 3" strokeWidth="1.6" />
    <ellipse cx="60" cy="53" rx="48" ry="29" fill="#f7b190" stroke="#fff1ba" strokeWidth="3" />
    <path fill="#f7d8aa" d="M15 53Q36 49 42 39Q60 49 78 39Q84 49 105 53Q84 57 78 67Q60 57 42 67Q36 57 15 53Z" />
    {[27,43,60,77,93].map(x => <path key={x} transform={`translate(${x} 53)`} fill="#579e95" d="M-5 0L0 -6L5 0L0 6Z" />)}
    {[31,74].map(y => <path key={y} d={`M40 ${y}q20 ${y < 50 ? -7 : 7} 40 0`} fill="none" stroke="#fff1cf" strokeWidth="2" strokeDasharray="2 3" />)}
  </>,
  decor_lamp: <LampArt />,
  decor_picture: <>
    <rect x="6" y="10" width="108" height="90" rx="8" fill="#d99056" stroke="#804932" strokeWidth="5" />
    <path d="M10 15H110L99 25H20V84L10 95Z" fill="#ffcf8d" />
    <path d="M10 95L20 84H99L110 95Z" fill="#b46a41" />
    <path d="M10 14L110 96M10 96L110 14" stroke="#985839" strokeWidth="2" />
    <rect x="18" y="22" width="84" height="66" fill="#88cbdb" stroke="#ffedbd" strokeWidth="5" />
    <circle cx="79" cy="42" r="16" fill="#ffe59a" />
    <circle cx="79" cy="42" r="12" fill="#ffbf5b" />
    <path fill="#fff7df" d="M21 43Q24 35 30 37Q37 24 45 37Q59 35 61 43ZM67 53Q72 45 81 48Q90 38 99 50V53Z" />
    <path fill="#7998af" d="M21 70L47 36L67 60L77 51L99 72V85H21Z" />
    <path fill="#566e8b" d="M47 36L51 58L43 73H76Z" />
    <path fill="#fff7e6" d="M34 53L47 36L61 53L50 49L45 54L41 49Z" />
    <path fill="#3c9086" d="M21 63Q60 80 99 57V85H21Z" />
    <path fill="#9cc469" d="M21 80Q63 59 99 76V85H21Z" />
    <path fill="#fff0bd" d="M59 70Q39 76 60 79L48 85H69Q78 79 58 76Q51 74 59 70Z" />
    <path fill="#fff" opacity=".22" d="M47 25H61L21 75V57ZM69 25H75L27 85H21Z" />
    <path d="M20 15H69M12 25V53" stroke="#fff1c6" strokeWidth="3" />
  </>,
  decor_flags: <>
    <path d="M4 22Q60 81 116 22" fill="none" stroke="#82488a" strokeWidth="5"/>
    {["#fe4764","#ffad24","#14bbac","#9158da","#fa617a"].map((fill,i) =>
      <path key={fill} fill={fill} transform={`translate(${12+i*24} ${52-5*i**2+20*i-20}) rotate(${40-i*20})`} d="M-12 0H12L0 41Z"/>)}
  </>,
  decor_flower: <>
    <ellipse cx="60" cy="103" rx="32" ry="5" fill="#743e29" opacity=".24" />
    <path stroke="#39785a" strokeWidth="7" d="M60 37V84" />
    {[false,true].map(mirror => <g key={String(mirror)} transform={mirror ? "translate(120 -4) scale(-1 1)" : undefined}>
      <path fill="#52ad78" stroke="#367558" strokeWidth="3" d="M57 78Q20 83 14 49Q45 46 57 78Z" />
      <path d="M23 56Q39 63 49 73M30 60L40 60" fill="none" stroke="#c3e790" strokeWidth="3" />
    </g>)}
    {[0,60,120,180,240,300].map(a => <g key={a} transform={`rotate(${a} 60 35)`}>
      <path fill="#f8818d" stroke="#bc505c" strokeWidth="3" d="M60 35C25 -2 95 -9 60 35Z" />
      <path d="M54 15Q55 10 60 10" stroke="#ffd5ba" fill="none" strokeWidth="4" />
    </g>)}
    <circle cx="60" cy="35" r="14" fill="#ffce51" stroke="#c87532" strokeWidth="3" />
    <ellipse cx="55" cy="30" rx="6" ry="4" fill="#fff8ba" />
    <path fill="#8575bc" stroke="#664768" strokeWidth="4" d="M31 77H89L83 101Q60 110 37 101Z" />
    <path fill="#b6a1e2" d="M37 84H74L71 102Q52 105 41 100Z" />
    <rect x="27" y="74" width="66" height="11" rx="5" fill="#c6abe5" stroke="#664768" strokeWidth="3" />
    <path stroke="#fff1d2" fill="none" strokeWidth="3" d="M36 78H53M44 91Q52 102 60 91Q68 102 76 91" />
  </>,
  food_apple: (
    <>
      <path
        fill="#ee4142"
        d="M60 31C-5 4 8 112 50 103Q60 100 70 103C112 112 125 4 60 31Z"
      />
      <path
        fill="#cc3042"
        d="M22 68Q48 112 91 80Q103 70 104 49Q108 86 82 101Q74 105 62 102Q35 111 22 68"
      />
      <path fill="#ff7561" d="M25 55Q27 24 56 34Q40 57 25 55" />
      <path
        d="M61 35Q61 17 52 9"
        fill="none"
        stroke="#7e412a"
        strokeWidth="7"
      />
      <path fill="#66bb45" d="M62 25Q62 2 98 5Q91 32 62 25" />
      <path fill="#278c55" d="M62 25 98 5Q89 31 62 25" />
      <ellipse
        cx="35"
        cy="45"
        rx="6"
        ry="9"
        transform="rotate(30 35 45)"
        fill="#ffe5cb"
      />
    </>
  ),
  food_soup: (
    <>
      <path
        stroke="#fffefa"
        strokeWidth="5"
        fill="none"
        d="M34 30c9-9-6-10 2-20M53 28c8-7-6-11 2-22M71 29c9-9-6-10 2-19"
      />
      <rect x="37" y="90" width="46" height="10" rx="4" fill="#187d96" />
      <path fill="#149fae" d="M6 49Q12 98 60 97T114 49" />
      <path fill="#42c9c1" d="M7 49Q21 93 56 90Q85 88 99 49" />
      <path
        stroke="#fff5bf"
        strokeWidth="5"
        fill="none"
        d="M15 69Q60 87 105 69"
      />
      <ellipse cx="60" cy="49" rx="55" ry="18" fill="#fffbe2" />
      <ellipse cx="60" cy="50" rx="48" ry="13" fill="#eb8720" />
      <ellipse cx="60" cy="53" rx="43" ry="10" fill="#ffb62a" />
      <path d="M79 50L108 12" stroke="#5572a3" strokeWidth="10" />
      <path d="M77 48L106 10" stroke="#c3e1fc" strokeWidth="7" />
      <path d="M24 52l8-4m28 7 7 1" stroke="#f36439" strokeWidth="8" />
      <path
        d="M51 55Q33 54 42 44Q50 42 51 52Q56 39 62 46Q65 52 51 55"
        fill="#409e45"
      />
    </>
  ),
  food_pie: (
    <>
      <ellipse cx="60" cy="80" rx="57" ry="20" fill="#5796be" />
      <ellipse cx="60" cy="76" rx="57" ry="20" fill="#fffbe2" />
      <path d="M7 49 17 76Q60 98 103 76L113 49" fill="#af5428" />
      <path d="M15 53 24 76Q59 91 96 76L105 53" fill="#ed8535" />
      <path
        d="M26 59l4 16m13-10 2 14m15-12v13m15-1 2-14m13 10 4-15"
        stroke="#ffc265"
        strokeWidth="6"
      />
      <ellipse
        cx="60"
        cy="47"
        rx="49"
        ry="22"
        fill="#b62a55"
        stroke="#e7882f"
        strokeWidth="12"
      />
      <path
        d="M24 36 71 68M45 27 94 60M69 27 104 49M17 49 47 29M27 60 74 28M49 69 97 36"
        stroke="#ffbd52"
        strokeWidth="7"
      />
      <ellipse
        cx="60"
        cy="45"
        rx="50"
        ry="22"
        fill="none"
        stroke="#ffe090"
        strokeWidth="8"
        strokeDasharray="7 5"
      />
      <path
        d="M58 27Q40 25 39 11Q54 9 58 27Q60 7 81 8Q77 25 58 27"
        fill="#3cac63"
      />
      {[47, 63, 76].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i === 1 ? 23 : 30})`}>
          <circle r="10" fill="#d92647" />
          <circle cx="-2" cy="-3" r="6" fill="#ff5d60" />
          <circle cx="-3" cy="-5" r="2.5" fill="#ffd9af" />
        </g>
      ))}
    </>
  ),
  need_umbrella: (
    <>
    <ellipse cx="42" cy="104" rx="35" ry="5" fill="#84432c" opacity=".21" />
    <g transform="rotate(18 60 55)">
      <path
        d="M60 9V85a11 11 0 1 1-22 0"
        stroke="#704849"
        strokeWidth="7"
        fill="none"
      />
      <path
        d="M60 78V85a11 11 0 1 1-22 0"
        stroke="#fa6958"
        strokeWidth="10"
        fill="none"
      />
      <path
        stroke="#694753" strokeWidth="4" fill="#36789c"
        d="M6 60Q12 14 60 14T114 60Q101 50 87 60Q60 51 33 60Q21 49 6 60"
      />
      <path
        fill="#46a8b7"
        d="M6 58Q11 15 60 14Q38 25 33 58Q22 47 6 58M114 58Q108 15 60 14Q82 25 87 58Q98 47 114 58"
      />
      <path fill="#71dcea" d="M33 58Q38 24 60 14Q82 23 87 58Q60 43 33 58" />
      <path fill="#318599" d="M60 14Q96 29 107 52Q94 47 87 56Q81 24 60 14Z" />
      <path stroke="#fff4cc" strokeWidth="3" fill="none" d="M8 56Q20 46 33 56Q60 43 87 56Q100 46 112 56" />
      <path stroke="#d4fff2" strokeWidth="5" d="M45 40q3-10 9-14M22 39l7 -7" />
      <path fill="#ffdb75" d="M64 29l3 6 6 1 -5 4 1 6 -6 -3 -5 3 1 -6 -5 -4 7 -1Z" />
    </g>
    </>
  ),
  want_ball: (
    <g transform="rotate(-24 60 55)">
      <circle cx="60" cy="55" r="49" fill="#f84d43" />
      <path
        fill="#ffdc41"
        d="M12 46Q23 7 60 6Q38 41 54 103Q21 100 12 66Q18 46 44 30Q27 32 12 46M55 29Q93 30 108 49Q102 15 70 8Z"
      />
      <path fill="#319cd7" d="M48 29Q32 59 54 103Q87 108 104 77Q86 37 48 29" />
      <path fill="#fff5ce" d="M54 30Q83 34 109 57L106 71Q79 41 54 30" />
      <path
        fill="#813033"
        opacity=".2"
        d="M12 64Q74 121 108 46A49 49 0 0 1 12 64"
      />
      <circle cx="60" cy="55" r="48" stroke="#884443" strokeWidth="3" fill="none" />
      <path d="M22 35Q40 7 73 15" fill="none" stroke="#fff6d8" strokeWidth="5" opacity=".55" />
      <ellipse cx="50" cy="28" rx="11" ry="8" fill="#fff9ed" />
      <ellipse cx="32" cy="39" rx="7" ry="4" fill="#fff" opacity=".65" />
    </g>
  ),
  want_car: (
    <>
      <path stroke="#80413a" strokeWidth="4" fill="#e65532" d="M24 59 32 32Q35 21 49 21H65Q76 21 84 36L96 54Z" />
      <path
        fill="#a2eef8"
        stroke="#ffb44c"
        strokeWidth="4"
        d="M35 52 40 33Q41 30 48 30H55V52ZM64 30Q72 28 84 52H64Z"
      />
      <path stroke="#fffde7" strokeWidth="4" d="M41 45L48 35M69 36L74 43" />
      <rect x="6" y="48" width="108" height="35" rx="14" fill="#ce4227" stroke="#80413a" strokeWidth="4" />
      <rect x="6" y="48" width="108" height="27" rx="13" fill="#ff7549" />
      <path d="M16 54H58M66 54H74" stroke="#ffdbad" strokeWidth="4" />
      <path d="M13 62H96" stroke="#ffce55" strokeWidth="6" />
      <rect className="headlamp" x="100" y="56" width="14" height="11" rx="5" fill="#fffbca" />
      <rect x="3" y="73" width="114" height="9" rx="4" fill="#ffb547" stroke="#924936" strokeWidth="3" />
      {[30, 88].map((x) => (
        <g key={x}>
          <circle cx={x} cy="81" r="18" fill="#51404a" />
          <path d={`M${x-13} 80q2 -12 16 -12`} fill="none" stroke="#958086" strokeWidth="3" />
          <circle cx={x} cy="81" r="10" fill="#fff0b5" />
          <circle cx={x} cy="81" r="5" fill="#cf7845" />
        </g>
      ))}
    </>
  ),
  want_lights: (
    <>
      <path
        d="M5 17Q60 64 115 17M19 28v17m41-5v20m41-32v17"
        stroke="#2a8082"
        strokeWidth="4"
        fill="none"
      />
      {[19, 60, 101].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i === 1 ? 76 : 58})`}>
          <circle r="21" fill="#fff8b4" opacity=".8" />
          <g transform="scale(.4) translate(-50 -50)">
            <Star />
          </g>
        </g>
      ))}
      {[5, 37, 83, 115].map((x, i) => (
        <circle
          key={x}
          cx={x}
          cy={i === 0 || i === 3 ? 18 : 36}
          r="5"
          fill={i % 2 ? "#29b8b2" : "#f86559"}
        />
      ))}
    </>
  ),
  want_helicopter: (
    <>
      <path
        d="M44 75l-5 15m33-15 5 15M27 91h60l9-6M63 17v17"
        fill="none"
        stroke="#62444b"
        strokeWidth="6"
      />
      <g className="rotor">
        <path d="M20 17h85" stroke="#644853" strokeWidth="10" />
        <path d="M20 16h85" stroke="#6cc9c0" strokeWidth="5" />
      </g>
      <circle cx="63" cy="17" r="7" fill="#ff6956" />
      <path fill="#ec5341" stroke="#824938" strokeWidth="4" d="M50 53 9 36 6 51 43 70" />
      <path
        fill="#fba027" stroke="#824938" strokeWidth="4"
        d="M50 30H70C111 30 133 80 96 80H52Q29 80 29 56Q29 30 50 30"
      />
      <path
        fill="#ffcd39"
        d="M50 30H70Q103 30 111 61Q78 79 32 66Q22 34 50 30"
      />
      <path
        d="M70 37Q95 37 103 59H70Z"
        fill="#70d7ef"
        stroke="#237caa"
        strokeWidth="4"
      />
      <path d="M76 42q10 1 14 6" stroke="white" strokeWidth="4" />
      <circle
        cx="50"
        cy="50"
        r="11"
        fill="#8deafd"
        stroke="#2783b6"
        strokeWidth="4"
      />
      <path d="M45 48l4 -3M43 69h21" stroke="#fff9cd" strokeWidth="4" />
      <path d="M7 34l15 22M5 52l19-15" stroke="#66484b" strokeWidth="7" />
      <circle cx="14" cy="45" r="6" fill="#ffcf41" />
    </>
  ),
};

export function ItemArt({ id }: { id: ItemId }) {
  return (
    <g data-item={id} strokeLinecap="round" strokeLinejoin="round">
      {pictures[id]}
    </g>
  );
}

export function ItemIcon({ id, stretch = false }: { id: ItemId; stretch?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 120 110"
      width="100%"
      height="100%"
      preserveAspectRatio={stretch && id === "decor_rug" ? "none" : "xMidYMid meet"}
    >
      <ItemArt id={id} />
    </svg>
  );
}
