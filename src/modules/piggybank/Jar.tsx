import { useDroppable } from "@dnd-kit/core";
import type { WalletCoins } from "../../core/data/types";
import { coinStacks } from "../../core/economy";
import { Coin } from "../../components/ui/Coin";
import { Star } from "../../components/ui/ItemIcon";

export function Jar({ bank }: { bank: WalletCoins }) {
  const { setNodeRef, isOver } = useDroppable({ id: "jar" });
  const glass =
    "M51 38V57Q14 66 14 105V211Q14 252 54 252H166Q206 252 206 211V105Q206 66 169 57V38Z";
  return (
    <div
      ref={setNodeRef}
      className="glass-jar"
      data-over={isOver}
      aria-label="Банка"
    >
      <svg viewBox="0 0 220 268" aria-hidden width="100%" height="100%">
        <defs>
          <linearGradient id="glass">
            <stop stopColor="#55cddc" stopOpacity=".75" />
            <stop offset=".18" stopColor="#f4ffff" stopOpacity=".85" />
            <stop offset=".6" stopColor="#dcfbff" stopOpacity=".55" />
            <stop offset="1" stopColor="#55bfdf" stopOpacity=".86" />
          </linearGradient>
        </defs>
        <ellipse
          cx="110"
          cy="250"
          rx="108"
          ry="15"
          fill="#523098"
          opacity=".2"
        />
        <path d={glass} fill="url(#glass)" stroke="#42a5bb" strokeWidth="7" />
        <rect
          x="24"
          y="82"
          width="172"
          height="158"
          rx="32"
          fill="#91e7ed"
          opacity=".38"
        />
        <path
          d="M32 221Q39 239 62 239H158Q185 239 189 218"
          stroke="#5ab6cc"
          strokeWidth="11"
          fill="none"
        />
        {coinStacks(bank, 20).map(({ value, count }, i) => {
          const row = Math.floor(i / 4);
          const x = [1, 2, 0, 3][i % 4] * 40 + 26;
          const y = 193 - row * 30;
          return (
            <g
              key={i}
              transform={`rotate(${[9, -17, 17, -9][i % 4]} ${x + 24} ${y + 24})`}
            >
              {count > 1 && (
                <svg x={x} y={y - 6} width="48" height="48">
                  <Coin value={value} />
                </svg>
              )}
              <svg x={x} y={y} width="48" height="48">
                <Coin value={value} />
              </svg>
            </g>
          );
        })}
        <path
          d="M34 137V106Q34 89 51 81M34 159V164M187 125V167"
          stroke="#fff"
          strokeWidth="10"
          strokeLinecap="round"
          opacity=".88"
          fill="none"
        />
        <rect x="43" y="42" width="134" height="19" rx="8" fill="#9560cd" />
        <path
          d="M51 48H165"
          stroke="#d794ff"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <rect
          x="33"
          y="10"
          width="154"
          height="32"
          rx="16"
          fill="#94e8f0"
          stroke="#379bae"
          strokeWidth="6"
        />
        <rect
          x="43"
          y="15"
          width="134"
          height="15"
          rx="8"
          fill={isOver ? "#a7fa79" : "#3f97b2"}
          stroke="white"
          strokeWidth="4"
        />
        <g transform="translate(84 32) scale(.52)">
          <Star />
        </g>
      </svg>
    </div>
  );
}
