import { Icon } from "../../components/ui/Icon";
export const names = {
  apple: "Яблоко",
  carrot: "Морковь",
  ball: "Мяч",
  bear: "Мишка",
  book: "Книга",
  base: "Основа",
  jam: "Начинка",
  berry: "Украшение",
};
export type Item = keyof typeof names;
const art = {
  carrot: (
    <g transform="rotate(37 50 50)">
      <path
        fill="#379951"
        d="M47 39Q12 8 30 9L44 21Q41 -6 52 0Q59 1 55 22Q86 -5 72 18L55 40"
      />
      <path
        fill="#ff8327"
        stroke="#e66616"
        strokeWidth="3"
        d="M27 39Q24 20 51 25Q79 23 73 43L56 90Q50 103 43 89Z"
      />
      <path
        stroke="#ffc656"
        strokeLinecap="round"
        strokeWidth="6"
        d="M35 39h14M60 53h7M43 67h8"
      />
    </g>
  ),
  ball: (
    <>
      <circle cx="50" cy="50" r="43" fill="#f64f4a" />
      <path
        fill="#ffdc53"
        d="M9 38Q21 2 61 9Q27 12 29 87Q6 73 9 38M34 89Q70 71 80 19Q97 35 92 61Q76 96 34 89"
      />
      <path fill="#3cbbe5" d="M29 87Q28 10 61 9Q73 12 80 19Q70 71 34 89" />
      <ellipse
        cx="33"
        cy="27"
        rx="14"
        ry="7"
        fill="white"
        opacity=".6"
        transform="rotate(-32 33 27)"
      />
    </>
  ),
  bear: (
    <>
      <g fill="#b46232">
        {[21, 79].map((x) => (
          <g key={x}>
            <circle cx={x} cy="21" r="16" />
            <circle cx={x} cy="21" r="9" fill="#f59878" />
            <circle cx={x} cy="65" r="13" />
            <circle cx={x + (x === 21 ? 5 : -5)} cy="84" r="13" />
          </g>
        ))}
      </g>
      <ellipse cx="50" cy="72" rx="25" ry="23" fill="#e69953" />
      <ellipse cx="50" cy="40" rx="37" ry="31" fill="#d98943" />
      <ellipse cx="50" cy="51" rx="17" ry="14" fill="#ffe5bd" />
      <g fill="#502d23">
        <circle cx="36" cy="36" r="4" />
        <circle cx="64" cy="36" r="4" />
        <ellipse cx="50" cy="48" rx="7" ry="5" />
      </g>
      <path fill="#28aa98" d="M33 67L67 79V67L33 79Z" />
    </>
  ),
  book: (
    <g transform="rotate(-12 50 50)">
      <rect x="17" y="10" width="68" height="82" rx="9" fill="#33469d" />
      <rect x="21" y="74" width="62" height="13" rx="5" fill="#ffffda" />
      <rect x="17" y="6" width="68" height="70" rx="7" fill="#587eea" />
      <path stroke="#385ac6" strokeWidth="6" d="M28 7V76" />
      <path
        fill="#ffde61"
        d="M55 19L62 33 77 35 66 46 69 61 55 54 41 61 44 46 33 35 48 33Z"
      />
    </g>
  ),
  base: (
    <>
      <path fill="#c46826" d="M4 45L15 72Q50 91 85 72L96 45Z" />
      <ellipse cx="50" cy="45" rx="46" ry="24" fill="#ffbd51" />
      <ellipse cx="50" cy="45" rx="37" ry="16" fill="#e89234" />
      <path
        stroke="#ffdf8a"
        strokeWidth="6"
        d="M18 57L24 73M37 65L39 78M62 65L60 78M82 57L76 73"
      />
    </>
  ),
  jam: (
    <>
      <path
        fill="#c32464"
        stroke="#ff93ae"
        strokeWidth="5"
        d="M12 36H88L78 79Q50 95 22 79Z"
      />
      <ellipse cx="50" cy="35" rx="40" ry="19" fill="#ffb5bf" />
      <ellipse cx="50" cy="35" rx="34" ry="14" fill="#a8225b" />
      <path
        stroke="#ffdd98"
        strokeWidth="9"
        strokeLinecap="round"
        d="M58 34L86 7"
      />
    </>
  ),
  berry: (
    <>
      <path fill="#e9384c" d="M50 24C-12 3 15 80 50 94C85 80 112 3 50 24" />
      <path
        fill="#43ad54"
        d="M50 16Q30 0 17 7L33 20 16 33 41 29 50 42 60 28 85 32 67 19 81 6Q62 2 50 16"
      />
      <path
        stroke="#ffdb7e"
        strokeWidth="5"
        strokeLinecap="round"
        d="M31 44v4M68 44v4M43 56v4M58 56v4M50 73v3"
      />
    </>
  ),
};
export function ItemIcon({ id }: { id: Item }) {
  return id === "apple" ? (
    <Icon id="apple" />
  ) : (
    <svg aria-hidden viewBox="0 0 100 100" width="100%" height="100%">
      {art[id]}
    </svg>
  );
}
export function Pie({ step }: { step: number }) {
  return (
    <svg aria-hidden viewBox="0 0 120 100" width="100%" height="100%">
      <ellipse cx="60" cy="64" rx="59" ry="30" fill="#51adc6" />
      <ellipse cx="60" cy="60" rx="59" ry="29" fill="#fffee9" />
      <g transform="translate(10 5)" opacity={step ? 1 : 0.2}>
        {art.base}
        {step >= 2 && (
          <ellipse cx="50" cy="45" rx="37" ry="16" fill="#b22960" />
        )}
        {step >= 3 &&
          [14, 37, 60].map((x, i) => (
            <g
              key={x}
              transform={`translate(${x} ${i === 1 ? 6 : 17}) scale(.28)`}
            >
              {art.berry}
            </g>
          ))}
      </g>
    </svg>
  );
}
export function Bin({ kind, contents }: { kind: Item | "toys"; contents: Item[] }) {
  const basket = kind === "apple" || kind === "carrot";
  return (
    <svg aria-hidden viewBox="0 0 160 110" height="100%" width="100%">
      {basket && (
        <path
          d="M25 47C25 -9 135 -9 135 47"
          fill="none"
          stroke="#a05b31"
          strokeWidth="10"
        />
      )}
      <ellipse cx="80" cy="41" rx="74" ry="16" fill="#76412e" />
      {contents.map((item, i) => (
        <svg
          key={i}
          x={58 + (i - (contents.length - 1) / 2) * 29}
          y="4"
          width="44"
          height="44"
        >
          <ItemIcon id={item} />
        </svg>
      ))}
      <path
        fill={basket ? "#e8993b" : kind === "book" ? "#786de2" : "#249bb5"}
        d="M7 40H153L140 100Q80 112 20 100Z"
      />
      <path stroke="#ffffff55" strokeWidth="7" d="M13 58H147M17 84H143" />
      <rect
        x="3"
        y="36"
        width="154"
        height="13"
        rx="6"
        fill={basket ? "#ffc85e" : kind === "book" ? "#b39bff" : "#64d8e2"}
      />
      {kind === "toys" ? (
        <>
          <rect x="24" y="39" width="112" height="62" rx="28" fill="#fff6d9" />
          <svg x="30" y="45" width="50" height="50">
            <ItemIcon id="bear" />
          </svg>
          <svg x="80" y="45" width="50" height="50">
            <ItemIcon id="ball" />
          </svg>
        </>
      ) : (
        <>
          <circle cx="80" cy="69" r="34" fill="#fff6d9" />
          <svg x="53" y="42" width="54" height="54">
            <ItemIcon id={kind} />
          </svg>
        </>
      )}
    </svg>
  );
}
