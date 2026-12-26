import type { CoinDenomination } from "../../core/data/types";

const metals = {
  1: ["#db8014", "#ffca32", "#fff08c", "#934404"],
  2: ["#6793b4", "#bae5f6", "#f2fcff", "#2e5c81"],
  5: ["#cb5831", "#ff9361", "#ffdf9e", "#8a3219"],
};

export function Coin({ value }: { value: CoinDenomination }) {
  const [edge, face, light, ink] = metals[value];
  return (
    <svg aria-hidden viewBox="0 0 80 80" width="100%" height="100%">
      <circle cx="40" cy="42" r="37" fill={edge} />
      <circle
        cx="40"
        cy="38"
        r="36"
        fill={face}
        stroke={edge}
        strokeWidth="3"
      />
      <circle
        cx="40"
        cy="38"
        r="30"
        fill="none"
        stroke={light}
        strokeWidth="5"
      />
      <path
        d="M14 30Q18 17 31 12"
        fill="none"
        stroke="white"
        strokeLinecap="round"
        strokeWidth="4"
      />
      <text
        x="40"
        y="54"
        textAnchor="middle"
        fontFamily="Trebuchet MS, Arial, sans-serif"
        fontWeight="900"
        fontSize="46"
        fill={ink}
      >
        {value}
      </text>
    </svg>
  );
}
