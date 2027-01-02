import { useId } from "react";
import type { CoinDenomination } from "../../core/data/types";

const metals = {
  1: ["#ce7715", "#ffcb35", "#fff4a8", "#763709"],
  2: ["#628aaa", "#b6def4", "#f7ffff", "#23486b"],
  5: ["#b44b25", "#ff9353", "#ffe4a0", "#752613"],
};

export function Coin({ value }: { value: CoinDenomination }) {
  const [edge, face, light, ink] = metals[value];
  const id = useId();
  return (
    <svg aria-hidden viewBox="0 0 80 80" width="100%" height="100%"
      style={{ padding: value === 1 ? 2.5 : value === 2 ? 1.25 : 0 }}>
      <defs>
        <linearGradient id={id} x2=".55" y2="1">
          <stop stopColor={light} />
          <stop offset=".34" stopColor={face} />
          <stop offset=".62" stopColor={light} />
          <stop offset="1" stopColor={face} />
        </linearGradient>
      </defs>
      <circle cx="40" cy="41" r="38" fill={ink} />
      <circle cx="40" cy="39" r="37" fill={`url(#${id})`} stroke={edge} strokeWidth="2.5" />
      <circle cx="40" cy="40" r="30" fill="none" stroke={light} strokeWidth="4" />
      <circle cx="40" cy="38" r="30" fill={face} stroke={edge} strokeWidth="2.5" />
      <path d="M12 38A28 28 0 0 1 66 28Q51 26 15 50Z" fill={light} opacity=".56" />
      <path d="M10 26Q16 11 32 7M40 6h2" fill="none" stroke="white"
        strokeLinecap="round" strokeWidth="3.5" opacity=".92" />
      <path d="M60 62l2 3m3-8 3 2m-13 7 1 3" stroke={edge} strokeWidth="2" strokeLinecap="round" />
      <text x="40" y="55" textAnchor="middle" fontFamily="Trebuchet MS, Arial, sans-serif"
        fontWeight="900" fontSize="47" fill={ink} stroke={light} strokeWidth="2.5" paintOrder="stroke">
        {value}
      </text>
    </svg>
  );
}
