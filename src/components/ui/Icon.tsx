const icons = {
  Альбом: (
    <g transform="rotate(-9 50 50)">
      <rect x="14" y="9" width="74" height="86" rx="12" fill="#75439e"/>
      <rect x="20" y="19" width="65" height="70" rx="8" fill="#fff4cd"/>
      <rect x="14" y="5" width="74" height="78" rx="10" fill="#b673e6"/>
      <path d="M27 6V83" stroke="#9053c3" strokeWidth="6"/>
      <path fill="#ffd64c" stroke="white" strokeWidth="4" strokeLinejoin="round"
        d="M56 18L63 35 81 37 67 50 71 68 56 59 40 68 44 50 31 37 49 35Z"/>
    </g>
  ),
  Дела: (
    <>
      <path
        fill="#ffcb65"
        stroke="#9c542e"
        strokeWidth="6"
        d="M25 53C25 1 75 1 75 53"
      />
      <path fill="#f65542" d="M20 64C-3 21 56 13 53 56" />
      <path
        fill="#69b635"
        d="M30 32Q10 30 13 14Q34 12 30 32M59 31Q54 2 69 11L71 23Q93 4 90 23L73 37"
      />
      <path fill="#ff8724" d="M45 66Q44 9 79 36Q88 50 57 70" />
      <path fill="#bb5b2b" d="M10 50H90L81 88H19Z" />
      <path
        stroke="#ffbd59"
        strokeWidth="9"
        d="M26 55L30 83M50 55V83M74 55L70 83M11 69H89"
      />
      <rect x="5" y="44" width="90" height="12" rx="5" fill="#ffe191" />
    </>
  ),
  Магазин: (
    <>
      <path fill="#fff6cf" d="M13 35H87V87H13Z" />
      <path fill="#527687" d="M23 52H48V76H23ZM56 52H78V87H56Z" />
      <path fill="#f95745" d="M6 36L18 13H82L94 36Z" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          transform={`translate(${6 + i * 17.6} 0)`}
          fill={i % 2 ? "#fff9e3" : "#e84339"}
          d={`M0 36l${12 - i * 4.8} -23h12.8L17.6 36v4a8.8 8.8 0 0 1 -17.6 0Z`}
        />
      ))}
      <path stroke="#a95435" strokeWidth="6" d="M10 88H90" />
    </>
  ),
  Копилка: (
    <>
      <circle
        cx="47"
        cy="18"
        r="14"
        fill="#ffdb4c"
        stroke="#ed9316"
        strokeWidth="4"
      />
      <path fill="#f47d99" d="M25 66H41V89H25ZM60 66H76V89H60Z" />
      <ellipse cx="49" cy="55" rx="39" ry="29" fill="#ffadc0" />
      <path fill="#ff94ad" d="M57 35L76 18 78 46" />
      <circle cx="70" cy="50" r="4" fill="#572838" />
      <rect x="77" y="51" width="18" height="19" rx="6" fill="#f56889" />
      <path stroke="#af4363" strokeWidth="5" d="M32 36H53" />
      <path
        stroke="#ffabc4"
        strokeWidth="6"
        fill="none"
        d="M13 55Q-2 45 9 39"
      />
    </>
  ),
  apple: (
    <>
      <path
        fill="#ea4739"
        d="M50 31C-5 7 7 95 40 90Q50 86 60 90C93 95 105 7 50 31"
      />
      <path stroke="#86401c" strokeWidth="7" d="M49 36L45 10" />
      <path fill="#68ac2b" d="M51 26Q52 2 82 6Q76 27 51 26" />
      <ellipse cx="30" cy="45" rx="6" ry="9" fill="#ffafa2" />
    </>
  ),
  coin: (
    <>
      <circle
        cx="50"
        cy="51"
        r="44"
        fill="#ffa91a"
        stroke="#dc7914"
        strokeWidth="6"
      />
      <circle
        cx="50"
        cy="48"
        r="36"
        fill="#ffca2c"
        stroke="#fff585"
        strokeWidth="6"
      />
      <path
        fill="#fff493"
        d="M50 19L59 37 80 40 65 55 68 76 50 66 32 76 35 55 20 40 41 37Z"
      />
    </>
  ),
  lock: (
    <>
      <rect
        x="29"
        y="15"
        width="42"
        height="59"
        rx="21"
        stroke="currentColor"
        strokeWidth="11"
        fill="none"
      />
      <rect x="16" y="42" width="68" height="48" rx="12" fill="currentColor" />
      <circle cx="50" cy="64" r="8" fill="white" />
    </>
  ),
};
export function Icon({ id }: { id: keyof typeof icons }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className="h-full w-full">
      {icons[id]}
    </svg>
  );
}
