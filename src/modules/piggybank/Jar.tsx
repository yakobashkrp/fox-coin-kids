import { useId } from "react";
import { useDroppable } from "@dnd-kit/core";
import type { WalletCoins } from "../../core/data/types";
import { coinStacks } from "../../core/economy";
import { Coin } from "../../components/ui/Coin";

export function Jar({ bank }: { bank: WalletCoins }) {
  const { setNodeRef, isOver } = useDroppable({ id: "jar" });
  const id = useId();
  const pink = `url(#${id})`;
  return (
    <div ref={setNodeRef} className="glass-jar" data-over={isOver} aria-label="Хрюшка-копилка">
      <svg viewBox="0 0 320 248" aria-hidden width="100%" height="100%">
        <defs>
          <radialGradient id={id} cx=".38" cy=".25" r=".78">
            <stop stopColor="#ffe2c9" />
            <stop offset=".55" stopColor="#ffae9f" />
            <stop offset="1" stopColor="#ef7779" />
          </radialGradient>
          <radialGradient id={`${id}-shadow`}>
            <stop stopColor="#8c4729" stopOpacity=".4" />
            <stop offset="1" stopColor="#8c4729" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="153" cy="224" rx="151" ry="23" fill={`url(#${id}-shadow)`} />
        <g className="pig-body" stroke="#883f34" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
          <path d="M276 120C322 123 310 76 295 91S308 115 316 86" fill="none" />
          <path d="M67 184L70 216Q71 226 81 226H102Q112 226 113 201M201 200L205 219Q206 226 217 226H239Q249 226 249 190" fill="#ec8081" />
          <path d="M44 120C44 52 98 21 168 21C244 21 290 62 290 124Q290 213 169 214Q44 216 44 120Z" fill={pink} />
          <path d="M192 37Q224 42 239 56M248 64l2 2" stroke="#fff4e3" strokeWidth="8" fill="none" />
          <rect x="127" y="24" width="66" height="13" rx="6.5" stroke="#ffceaf"
            fill={isOver ? "#65c995" : "#6f3531"} strokeWidth="3" />
          <rect x="140" y="67" width="127" height="129" rx="40" fill="#b75752" stroke="#ffddbc" />
          <rect x="147" y="75" width="113" height="114" rx="34" fill="#ffe5c7" stroke="none" />
          <g stroke="none">
            {coinStacks(bank, 20).map(({ value, count }, i) => {
              const x = [1, 2, 0, 3][i % 4] * 25 + 150;
              const y = 156 - Math.floor(i / 4) * 19;
              return (
                <g key={i}>
                  {count > 1 && <svg x={x} y={y - 5} width="32" height="32"><Coin value={value} /></svg>}
                  <svg x={x} y={y} width="32" height="32"><Coin value={value} /></svg>
                </g>
              );
            })}
          </g>
          <path d="M162 108Q162 87 187 86M196 86h2" fill="none" stroke="white" opacity=".8" />
          <path d="M25 94Q1 8 64 58M95 56Q162 5 137 97" fill={pink} />
          <path d="M32 79Q20 38 55 64M109 61Q143 33 130 81" fill="#da6569" stroke="none" />
          <path d="M12 128C12 88 34 56 81 56C125 56 150 87 150 127C150 200 12 203 12 128Z" fill={pink} />
          <path d="M44 80Q53 71 69 70" stroke="#fff4df" strokeWidth="7" fill="none" />
          {[48, 111].map(x => (
            <g key={x} stroke="none">
              <ellipse cx={x} cy="112" rx="9" ry="12" fill="#522e27" />
              <circle cx={x - 3} cy="108" r="3.6" fill="white" />
              <ellipse cx={x < 80 ? 35 : 125} cy="135" rx="12" ry="7" fill="#f17471" />
            </g>
          ))}
          <path d="M67 158Q80 171 93 158" fill="none" strokeWidth="4" />
          <ellipse cx="80" cy="135" rx="28" ry="17" strokeWidth="4" fill="#ff9491" />
          <path d="M70 133v5m20-5v5" strokeWidth="7" />
        </g>
      </svg>
    </div>
  );
}
