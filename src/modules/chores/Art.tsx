import { Icon } from "../../components/ui/Icon";
export const names = {
  mushroom: "Гриб", grape: "Виноград", pear: "Груша", pumpkin: "Тыква",
  car: "Машинка", train: "Паровоз", cheese: "Сыр", tomato: "Помидор",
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
  mushroom: <><path fill="#ffeac1" stroke="#ac6431" strokeWidth="4" d="M38 39Q7 98 50 94Q93 98 62 39Z"/><path fill="#b5542a" d="M4 50C7 -7 93 -7 96 50Q50 65 4 50"/></>,
  grape: <>{[0,1,2,3,4,5].map((i) => <circle key={i} fill="#8952be" stroke="#623490" strokeWidth="3" cx={[20,50,80,35,65,50][i]} cy={[29,29,29,54,54,79][i]} r="15"/>)}<path fill="#5aa33e" d="M50 22Q44 0 83 2Q79 22 50 22"/></>,
  pear: <><path fill="#aaca26" d="M34 32Q50 -5 66 32C70 49 92 52 85 77C75 103 25 103 15 77C8 52 30 49 34 32"/><path stroke="#814124" strokeWidth="6" d="M50 22L58 3"/></>,
  pumpkin: <><path stroke="#447b32" strokeWidth="12" d="M50 32L44 7"/>{[28,72,50].map(x => <ellipse key={x} cx={x} cy="56" rx="23" ry="34" fill="#ff9517" stroke="#df6519" strokeWidth="4"/>)}</>,
  car: <><path fill="#e84d41" d="M4 73V45L22 40L35 16H71L83 42L96 49V73Z"/><path fill="#adf5ff" d="M31 40L41 23H65L73 40Z"/><path stroke="#354763" strokeWidth="24" strokeLinecap="round" d="M25 74h1M74 74h1"/></>,
  train: <><path fill="#258ec5" d="M7 71V39H51V11H92V71Z"/><path fill="#fecc43" d="M15 39V17H34V39M60 21H83V43H60Z"/><path stroke="#cb443a" strokeWidth="24" strokeLinecap="round" d="M23 74h1M53 74h1M82 74h1"/></>,
  tomato: <><circle cx="50" cy="55" r="41" fill="#f34b31"/><path fill="#329647" d="M50 17L75 10L64 24L82 32L56 31L44 46L40 30L17 22L42 18L38 4Z"/></>,
  cheese: <><path fill="#ffc334" d="M6 55L69 14Q96 23 94 47V78L6 87Z"/><path fill="#ffe981" d="M6 55L69 14Q96 23 94 47Z"/><path stroke="#df871c" strokeLinecap="round" strokeWidth="14" d="M29 68h1M64 34h1M71 61h1"/></>,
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
export function Pizza({ toppings }: { toppings: readonly Item[] }) {
  return <svg viewBox="0 0 120 108" width="100%" height="100%" aria-hidden>
    <ellipse cx="60" cy="57" rx="59" ry="50" fill="#51adc6" />
    <ellipse cx="60" cy="53" rx="59" ry="50" fill="#fffee9" />
    <ellipse cx="60" cy="55" rx="52" ry="44" fill="#c36b28" />
    <ellipse cx="60" cy="51" rx="52" ry="44" fill="#ffbd51" />
    <ellipse cx="60" cy="51" rx="44" ry="37" fill="#ed6535" />
    <ellipse cx="60" cy="51" rx="40" ry="33" fill="#ffe493" />
    {toppings.map((id, i) => (
      <svg key={i} x={[22, 56, 40][i]} y={[39, 39, 14][i]} width="40" height="40">
        <ItemIcon id={id} />
      </svg>
    ))}
  </svg>;
}

export function Pie({ step, recipe }: { step: number; recipe?: Item[] }) {
  return (
    <svg aria-hidden viewBox="0 0 120 100" width="100%" height="100%">
      <ellipse cx="60" cy="64" rx="59" ry="30" fill="#51adc6" />
      <ellipse cx="60" cy="60" rx="59" ry="29" fill="#fffee9" />
      <g transform="translate(10 5)" opacity={step ? 1 : 0.2}>
        {recipe && recipe[1] !== "jam" ? <>
          {recipe[0] === "base" && art.base}
          {recipe.slice(0, step).map((id, i) => id !== "base" && (
            <svg key={id} x={8 + i * 23} y={i === 1 ? 4 : 18} width="40" height="40">
              <ItemIcon id={id} />
            </svg>
          ))}
        </> : <>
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
        </>}
      </g>
    </svg>
  );
}
export function Bin({ kind, contents, hints }: { kind: Item; hints?: Item[]; contents: Item[] }) {
  const basket = !["book", "ball", "car", "train"].includes(kind);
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
      {hints?.length === 2 ? (
        <>
          <rect x="24" y="39" width="112" height="62" rx="28" fill="#fff6d9" />
          <svg x="30" y="45" width="50" height="50">
            <ItemIcon id={hints[0]} />
          </svg>
          <svg x="80" y="45" width="50" height="50">
            <ItemIcon id={hints[1]} />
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
