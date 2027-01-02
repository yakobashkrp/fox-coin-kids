import { useId, type ReactNode } from "react";
import type { Ornament } from "../../core/economy/tree";
import type { TreeDecoration } from "../../core/data/types";
import { ItemArt, Star } from "./ItemIcon";

export function Toy({ kind, x, y, size }: { kind: Ornament; x: number; y: number; size: number }) {
  return (
    <g data-ornament={kind} transform={`translate(${x} ${y}) scale(${size / 100}) translate(-50 -50)`}>
      {kind === "star" ? <>
        <Star />
        <path d="M50 13L50 51L66 39ZM50 51L72 84L68 60L87 41Z" fill="#ec912d" />
        <path d="M50 51L30 61L26 84ZM50 51L16 43L37 39Z" fill="#fff3a8" />
        <circle cx="47" cy="45" r="6" fill="#fff9ca" />
      </> : kind === "bow" ? (
        <g transform="translate(-10 -5)"><ItemArt id="wear_bow" /></g>
      ) : kind === "lights" ? <>
        <path d="M3 19Q50 66 97 19" stroke="#673055" strokeWidth="8" fill="none" />
        {[15, 50, 85].map((cx, i) => <circle key={cx} className="fir-light" cx={cx} cy={i === 1 ? 64 : 44}
          r="15" fill={["#ff5265", "#ffdb36", "#7c77ff"][i]} stroke="white" strokeWidth="4" />)}
      </> : <>
        <rect x="37" y="3" width="26" height="20" rx="6" fill="#ffcf55" />
        <circle cx="50" cy="56" r="39" fill={kind === "red" ? "#ee3258" : "#3485ef"} stroke="#fff2ba" strokeWidth="5" />
        <path d="M17 58Q49 87 84 53Q71 109 25 82Z" fill="#572976" opacity=".23" />
        <path d="M21 62Q50 78 79 62" fill="none" stroke="#fff1bc" strokeWidth="5" strokeDasharray="7 5" />
        <circle cx="55" cy="32" r="4" fill="#fffbd8" />
        <ellipse cx="36" cy="38" rx="11" ry="8" fill="white" opacity=".86" />
      </>}
    </g>
  );
}

export function Fir({ decorations = [], children }: {
  decorations?: readonly TreeDecoration[]; children?: ReactNode;
}) {
  const needles = useId();
  return (
    <svg className="fir" viewBox="0 0 300 320" width="100%" height="100%" aria-hidden>
      <defs>
        <linearGradient id={needles} x1=".2" y1=".1" x2=".6" y2="1">
          <stop stopColor="#284f45" stopOpacity=".7" />
          <stop offset=".58" stopColor="#c5ea87" stopOpacity=".22" />
          <stop offset="1" stopColor="#124f53" stopOpacity=".56" />
        </linearGradient>
      </defs>
      <ellipse cx="150" cy="305" rx="93" ry="12" fill="#84462e" opacity=".13" />
      <ellipse cx="150" cy="303" rx="65" ry="7" fill="#84462e" opacity=".2" />
      <path d="M124 244H176V302H124Z" fill="#955343" />
      <path d="M105 273H195L185 305H115Z" fill="#e56241" />
      <path d="M157 280H192L183 304H150Z" fill="#b84a36" />
      <path d="M121 288L124 299" stroke="#ffa976" strokeWidth="6" strokeLinecap="round" />
      <rect x="99" y="274" width="102" height="13" rx="6" fill="#ffc54a" />
      {[0, 1, 2].map(i => (
        <g key={i} transform={`translate(150 ${253-i*63}) scale(${1-i*.18} 1)`}>
          <path d="M0 -109Q-55 -42 -135 -9Q-156 6 -96 5Q-109 28 -47 11Q-19 37 19 14Q73 33 76 9Q139 27 114 4Q165 4 130 -14Q62 -41 0 -109"
            fill={["#117666","#138b6b","#21ac74"][i]} stroke="#126965" strokeWidth="6" strokeLinejoin="round" />
          <path d="M0 -104Q-51 -44 -130 -10Q-107 8 -67 -14Q-72 7 -33 -7Q-11 20 17 -2Q64 18 64 -8Q91 5 129 -11Q52 -48 0 -104Z"
            fill={`url(#${needles})`} />
          <path d="M-116 -6Q-75 -14 -45 -40Q-63 -15 -73 -12Q-44 -11 -17 -41Q-25 -14 -48 -4Q-65 3 -68 -5Q-94 4 -116 -6M12 -43Q39 -17 58 -19Q43 -26 39 -42Q74 -13 110 -9Q81 -1 66 -10Q60 8 12 -43Z"
            fill="#84d7a1" opacity=".57" />
          <path d="M-22 0Q-8 -8 0 -31Q6 -8 23 -4Q8 2 0 -6Q-7 6 -22 0" fill="#9ade95" opacity=".68" />
          <path d="M0 -102Q-68 -28 -124 -11Q-80 -10 -52 -28Q-59 -12 -32 -28L0 -78Q36 -44 62 -39Z" fill="#7ae494" />
          <path d="M-87 -22Q-70 -26 -56 -39M44 -49L59 -40" stroke="#ccffbb" strokeWidth="7" strokeLinecap="round" />
        </g>
      ))}
      {decorations.includes("lights") && <path data-ornament="lights" d="M91 89Q145 142 211 92M67 157Q142 216 236 151M43 218Q150 277 257 218"
        fill="none" stroke="#ffe783" strokeWidth="6" />}
      {decorations.includes("lights") && [0,1,2].map(row => (
        <g key={row}>
          {[-2,-1,0,1,2].map(i => (
            <circle className="fir-light" key={i} cx={150+i*(29+row*12)} cy={116+row*65-i*i*6}
              r="6" fill={["#ffac56","#fffaae","#fc78c7","#77faff","#ffdf38"][i+2]} />
          ))}
        </g>
      ))}
      {(["red", "blue"] as const).map(kind => decorations.includes(kind) &&
        [0,1,2].map(i => (
          <Toy key={kind+i} x={150 + (35+i*14) * ((kind === "red") === (i === 1) ? 1 : -1)}
            y={101+i*64} size={37} kind={kind} />
        )))}
      {decorations.includes("branchStar") && <Toy x={150} y={96} size={34} kind="star" />}
      {decorations.includes("bow") && <>
        <Toy x={150} y={149} size={49} kind="bow" />
        <Toy x={150} y={213} size={50} kind="bow" />
      </>}
      {decorations.includes("star") && <g className="fir-crown">
        <circle cx="150" cy="41" r="40" fill="#ffdb60" opacity=".22" />
        <Toy x={150} y={41} size={88} kind="star" />
      </g>}
      {children}
    </svg>
  );
}

export function Snow() {
  return <span className="fir-snow" aria-hidden>
    {Array.from({ length: 26 }, (_, i) => (
      <i key={i} style={{ left: (i * 31 % 100) + "%", animationDelay: i % 6 * .075 + "s" }} />
    ))}
  </span>;
}
