export function Register({ stall = false }: { stall?: boolean }) {
  return (
    <svg viewBox={stall ? "-10 -30 120 124" : "0 0 100 100"} aria-hidden width="100%" height="100%">
      {stall && <g>
        <path d="M-2 -6V86H102V-6" fill="none" stroke="#994622" strokeWidth="7"/>
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} transform={`translate(${20*i-10} -26)`}
            d="M0 0H20V20A10 10 0 0 1 0 20Z" fill={i%2 ? "#ff6558" : "#fff4cd"}/>
        ))}
      </g>}
      <rect x="19" y="10" width="43" height="36" rx="7" fill="#305972" />
      <rect x="25" y="16" width="31" height="17" rx="4" fill="#a3f3bd" />
      <path fill="#fffbe9" d="M68 45V13l6 4 6-4v32" />
      <path fill="#23818b" d="M7 66 17 34H83L93 66V89H7Z" />
      <path fill="#62d5cb" d="M7 64 17 34H83L93 64Z" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect
          key={i}
          x={24 + (i % 3) * 13}
          y={39 + Math.floor(i / 3) * 12}
          rx="3"
          width="10"
          height="8"
          fill="#fffbe9"
        />
      ))}
      <rect x="65" y="39" width="11" height="20" rx="3" fill="#ff7052" />
      <rect x="12" y="68" width="76" height="16" rx="4" fill="#304960" />
      <rect x="37" y="71" width="26" height="6" rx="3" fill="#ffcb53" />
    </svg>
  );
}
export function Scales() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden width="100%" height="100%">
      <path
        d="M50 16V83M21 30H79M29 85H71"
        stroke="#32577b"
        strokeWidth="9"
        strokeLinecap="round"
      />
      {[21, 79].map((x) => (
        <g key={x} transform={`translate(${x} 30)`}>
          <path
            d="M-18 29 0 0 18 29"
            stroke="#32577b"
            strokeWidth="3"
            fill="none"
          />
          <circle
            cy="20"
            r="10"
            fill="#ffdf55"
            stroke="#ed8e20"
            strokeWidth="3"
          />
          <path
            d="M-20 28H20C18 51-18 51-20 28"
            fill="#fff6c1"
            stroke="#ed8e20"
            strokeWidth="2"
          />
        </g>
      ))}
      <circle cx="50" cy="30" r="9" fill="#ffcd42" />
    </svg>
  );
}
