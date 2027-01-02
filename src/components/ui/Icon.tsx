const apple = "M50 32C10 10-4 60 23 87Q32 96 50 90Q68 96 77 87C104 60 90 10 50 32Z";
const star = "M50 9L63 36 93 40 71 61 76 91 50 77 24 91 29 61 7 40 37 36Z";

const icons = {
  Альбом: (
    <g transform="rotate(-8 50 50)">
      <rect x="15" y="12" width="70" height="80" rx="10" fill="#9460bf" />
      <rect x="17" y="66" width="68" height="20" rx="9" fill="#fff5ce" />
      <rect x="15" y="7" width="70" height="70" rx="10" fill="#c69aef" />
      <path d="M29 9V75" stroke="#88509f" />
      <path d="M38 15H73" stroke="#efd6ff" />
      <path d={star} transform="translate(30 16) scale(.52)" fill="#ffca43" stroke="#fff9dc" strokeWidth="8" />
    </g>
  ),
  Дела: (
    <>
      <path d="M23 51C23 -4 77 -4 77 51" fill="none" strokeWidth="10" />
      <path d="M23 51C23 -4 77 -4 77 51" fill="none" stroke="#ffcd69" />
      <circle cx="31" cy="42" r="18" fill="#ff6551" />
      <path fill="#94d550" d="M31 27Q10 29 11 11Q29 9 31 27M65 34Q48 17 61 9L70 20Q80 4 89 17L76 35Z" />
      <path fill="#ff983b" d="M43 58Q50 14 75 29Q89 40 66 61Z" />
      <path fill="#db8034" d="M11 49H89L81 88H19Z" />
      <path stroke="#ffcc72" strokeWidth="7" d="M29 58L32 83M50 58V83M71 58L68 83M18 70H82" />
      <rect x="6" y="45" width="88" height="13" rx="6" fill="#ffe191" />
    </>
  ),
  Магазин: (
    <>
      <rect x="13" y="33" width="74" height="55" rx="4" fill="#fff1bc" />
      <path fill="#72c9da" d="M23 54H46V76H23ZM56 54H77V88H56Z" />
      <path d="M29 65L35 59M62 64L66 60" stroke="white" />
      <path fill="#f7604c" d="M6 36L18 12H82L94 36V39Q85 54 76 39Q68 54 59 39Q50 54 41 39Q32 54 24 39Q15 54 6 39Z" />
      <path fill="#fff8da" stroke="none" d="M32 14H44L41 38Q32 50 24 38ZM56 14H68L76 38Q68 50 59 38Z" />
      <path d="M9 88H91" />
    </>
  ),
  Копилка: (
    <>
      <circle cx="43" cy="22" r="15" fill="var(--ui-gold)" />
      <path d="M38 18L42 15" stroke="#fff8c2" />
      <path d="M17 57Q2 54 6 43Q10 37 14 43Q16 49 7 50" fill="none" />
      <path fill="#ff9fba" d="M24 78C-3 54 23 23 58 34L75 21 76 41Q98 60 76 78L75 89H62L59 83Q46 87 40 83L37 89H24Z" />
      <path d="M31 46Q42 42 53 45" />
      <path d="M23 56L26 52" stroke="#ffe0df" />
      <circle cx="68" cy="53" r="4" fill="var(--ui-ink)" stroke="none" />
      <rect x="76" y="56" width="19" height="17" rx="7" fill="#ff738e" />
      <path d="M84 63V66" strokeWidth="3" />
    </>
  ),
  apple: (
    <>
      <path d={apple} fill="#fc5842" />
      <path d="M50 35L44 10" strokeWidth="6" />
      <path d="M50 25Q54 3 82 8Q74 30 50 25Z" fill="#85c947" />
      <path d="M22 53Q22 43 31 41" stroke="#ffe1b9" strokeWidth="7" fill="none" />
    </>
  ),
  emptyApple: (
    <g stroke="#c2966b" fill="#f5dfbd">
      <path d={apple} />
      <path d="M50 35L44 10M50 25Q54 3 82 8Q74 30 50 25Z" />
    </g>
  ),
  coin: (
    <>
      <circle cx="50" cy="51" r="45" fill="#ed9621" />
      <circle cx="50" cy="48" r="42" fill="var(--ui-gold)" stroke="#af601e" />
      <circle cx="50" cy="48" r="34" fill="none" stroke="#ffe98b" />
      <path d={star} transform="translate(20 17) scale(.6)" fill="#fff6ad" stroke="#cd741a" />
      <path d="M22 26Q27 19 36 16" stroke="#fffce1" strokeWidth="6" fill="none" />
    </>
  ),
  lock: (
    <>
      <path d="M29 50V32A21 21 0 0 1 71 32V50" strokeWidth="16" fill="none" />
      <path d="M29 50V32A21 21 0 0 1 71 32V50" stroke="#ffdfad" strokeWidth="7" fill="none" />
      <rect x="14" y="39" width="72" height="52" rx="13" fill="var(--ui-gold)" />
      <path d="M24 52Q25 47 33 47H60" stroke="#fff3ab" fill="none" />
      <path d="M47 68A7 7 0 1 1 53 68L55 77H45Z" fill="var(--ui-ink)" />
    </>
  ),
  star: <path d={star} fill="var(--ui-gold)" />,
  balloon: (
    <>
      <path d="M50 68C66 79 36 83 48 95" fill="none" />
      <path d="M50 57L42 73H58Z" fill="#ec517d" />
      <ellipse cx="50" cy="36" rx="29" ry="31" fill="#ff749d" />
      <path d="M31 31Q32 23 40 19" fill="none" stroke="#ffe8ec" strokeWidth="6" />
    </>
  ),
  car: (
    <>
      <path d="M18 48L30 23H63L78 46Z" fill="#e2faff" />
      <path d="M49 24V46" />
      <rect x="5" y="45" width="90" height="28" rx="12" fill="#5db5eb" />
      <circle cx="27" cy="73" r="11" fill="#fff5ca" strokeWidth="7" />
      <circle cx="73" cy="73" r="11" fill="#fff5ca" strokeWidth="7" />
      <path d="M84 54H90" stroke="#fff6ac" strokeWidth="6" />
    </>
  ),
  flower: (
    <>
      {[0, 72, 144, 216, 288].map(angle =>
        <ellipse key={angle} cx="50" cy="27" rx="18" ry="22" transform={`rotate(${angle} 50 50)`} fill="#ff92b9" />
      )}
      <circle cx="50" cy="50" r="17" fill="var(--ui-gold)" />
    </>
  ),
  butterfly: (
    <>
      <path d="M49 46C9 -16 -12 32 23 55C-2 86 37 103 49 65C63 103 102 86 77 55C112 32 91 -16 49 46Z" fill="#c49aea" />
      <path d="M50 40Q50 23 38 14M50 40Q50 23 62 14" fill="none" />
      <path d="M50 41V74" strokeWidth="10" />
      <circle cx="26" cy="36" r="9" fill="#ffe9a4" />
      <circle cx="74" cy="36" r="9" fill="#ffe9a4" />
    </>
  ),
};
export function Icon({ id }: { id: keyof typeof icons }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className="h-full w-full"
      stroke="var(--ui-ink)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
      {icons[id]}
    </svg>
  );
}
