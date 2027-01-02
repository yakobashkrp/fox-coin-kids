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
    <ellipse cx="60" cy="55" rx="57" ry="36" fill="#9d58c9"/>
    <ellipse cx="60" cy="55" rx="47" ry="26" fill="#f799ca" stroke="#ffed96" strokeWidth="5"/>
    <path fill="#fff3ac" d="M27 55L60 36 93 55 60 74Z"/>
  </>,
  decor_lamp: <>
    <circle cx="60" cy="48" r="48" fill="#fff796" opacity=".62"/>
    <path stroke="#7349a5" strokeWidth="11" d="M60 43V94M36 96H84"/>
    <path fill="#ff922c" d="M39 10H81L104 63H16Z"/>
    <path fill="#ffe35c" d="M48 10H70L81 63H33Z"/>
    <path stroke="#de5250" strokeWidth="7" d="M15 62H105"/>
  </>,
  decor_picture: <>
    <rect x="7" y="12" width="106" height="86" rx="9" fill="#ffdd87" stroke="#a6583f" strokeWidth="7"/>
    <path fill="#76d9f6" d="M18 22H102V88H18Z"/>
    <circle cx="78" cy="40" r="12" fill="#fff07b"/>
    <path fill="#5768b1" d="M18 79L49 35 86 88H18Z"/>
    <path fill="white" d="M36 54L49 35 63 55 47 49Z"/>
    <path fill="#43be83" d="M18 71Q42 92 102 57V88H18Z"/>
  </>,
  decor_flags: <>
    <path d="M4 22Q60 81 116 22" fill="none" stroke="#82488a" strokeWidth="5"/>
    {["#fe4764","#ffad24","#14bbac","#9158da","#fa617a"].map((fill,i) =>
      <path key={fill} fill={fill} transform={`translate(${12+i*24} ${52-5*i**2+20*i-20}) rotate(${40-i*20})`} d="M-12 0H12L0 41Z"/>)}
  </>,
  decor_flower: <>
    <path fill="#289977" d="M60 86Q18 83 16 51Q49 48 60 82Q67 48 105 52Q93 82 60 86"/>
    <path stroke="#25936a" strokeWidth="7" d="M60 37V89"/>
    {[0,60,120,180,240,300].map(a => <circle key={a} transform={`rotate(${a} 60 35)`} cx="60" cy="15" r="13" fill="#fb5784"/>)}
    <circle cx="60" cy="35" r="15" fill="#ffe260"/>
    <path fill="#5957bc" d="M31 77H89L83 101Q60 110 37 101Z"/>
    <rect x="27" y="74" width="66" height="11" rx="5" fill="#a793ff"/>
    <path stroke="#e9daff" strokeWidth="4" d="M36 78H53M43 90L45 97"/>
    <ellipse cx="55" cy="30" rx="6" ry="4" fill="#fff8ba"/>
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
    <g transform="rotate(18 60 55)">
      <path
        d="M60 9V85a11 11 0 1 1-22 0"
        stroke="#554586"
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
        fill="#4566cc"
        d="M6 60Q12 14 60 14T114 60Q101 50 87 60Q60 51 33 60Q21 49 6 60"
      />
      <path
        fill="#2eaae7"
        d="M6 58Q11 15 60 14Q38 25 33 58Q22 47 6 58M114 58Q108 15 60 14Q82 25 87 58Q98 47 114 58"
      />
      <path fill="#71dcea" d="M33 58Q38 24 60 14Q82 23 87 58Q60 43 33 58" />
      <path stroke="#c8fcff" strokeWidth="5" d="M45 40q3-10 9-14" />
    </g>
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
      <ellipse cx="50" cy="28" rx="11" ry="8" fill="#fff9ed" />
      <ellipse cx="32" cy="39" rx="7" ry="4" fill="#fff" opacity=".65" />
    </g>
  ),
  want_car: (
    <>
      <path fill="#e65532" d="M24 59 32 32Q35 21 49 21H65Q76 21 84 36L96 54Z" />
      <path
        fill="#a2eef8"
        stroke="#ffb44c"
        strokeWidth="4"
        d="M35 52 40 33Q41 30 48 30H55V52ZM64 30Q72 28 84 52H64Z"
      />
      <rect x="6" y="50" width="108" height="33" rx="14" fill="#ce4227" />
      <rect x="6" y="48" width="108" height="27" rx="13" fill="#ff7549" />
      <path d="M13 62H96" stroke="#ffce55" strokeWidth="6" />
      <rect className="headlamp" x="100" y="56" width="14" height="11" rx="5" fill="#fffbca" />
      <rect x="3" y="73" width="114" height="9" rx="4" fill="#ffb547" />
      {[30, 88].map((x) => (
        <g key={x}>
          <circle cx={x} cy="81" r="18" fill="#343950" />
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
        stroke="#3b466b"
        strokeWidth="6"
      />
      <path className="rotor" d="M20 17h85" stroke="#318fc6" strokeWidth="8" />
      <circle cx="63" cy="17" r="7" fill="#ff6956" />
      <path fill="#ec5341" d="M50 53 9 36 6 51 43 70" />
      <path
        fill="#fba027"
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
      <path d="M7 34l15 22M5 52l19-15" stroke="#366592" strokeWidth="7" />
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
