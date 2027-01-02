import { useId } from "react";
import type { Dish, Food } from "./cafe";

const scoops = { pink: "#ff8ea4", vanilla: "#fff0b6", cocoa: "#a46142", mint: "#a3d765" };
const shapes = {
  tomato: <><circle cx="50" cy="55" r="40" fill="#fa5136"/><path fill="#75be47" d="M50 4l8 16 23-4-17 13 9 14-23-10-22 9 9-15-17-12 23 5Z"/></>,
  cheese: <><path fill="#ffbf24" d="M6 54L68 13Q92 22 94 45V76L6 87Z"/><path fill="#ffed84" d="M6 54L68 13Q92 22 94 45Z"/><path stroke="#cd7920" strokeWidth="12" d="M30 69h1M65 34h1M73 60h1"/></>,
  mushroom: <><path fill="#fff0cb" d="M38 40Q6 96 50 94Q94 96 62 40Z"/><path fill="#b65b36" d="M5 51C8 -7 92 -7 95 51Q50 66 5 51Z"/></>,
  olive: <path fill="#423237" fillRule="evenodd" d="M8 50a42 39 0 1 0 84 0 42 39 0 1 0-84 0M33 50a17 15 0 1 0 34 0 17 15 0 1 0-34 0"/>,
  patty: <><rect x="4" y="29" width="92" height="49" rx="22" fill="#904328"/><ellipse cx="50" cy="38" rx="45" ry="21" fill="#bf6940"/><path d="M22 40l14-12M43 46l21-18M69 44l10-9"/></>,
  lettuce: <><path fill="#88cf41" d="M49 94Q5 81 13 60Q-6 25 25 26Q47-15 69 23Q108 16 87 56Q99 73 49 94Z"/><path stroke="#faf394" d="M49 87V31M49 60L28 43M50 69L71 44"/></>,
  cherry: <><path fill="#76c23f" d="M47 57Q51 24 74 7Q94 38 62 28Z"/><circle cx="44" cy="64" r="31" fill="#de2152"/></>,
  cream: <><path fill="#fffbec" d="M15 86Q-3 73 20 55Q12 40 37 31L47 6Q81 19 75 42Q94 45 83 61Q105 87 72 88Z"/><path stroke="#ebbf94" d="M22 56Q52 56 71 42M37 74Q68 74 82 61"/></>,
  strawberry: <><path fill="#ff4952" d="M50 96C-32 25 26 15 50 22C89 7 111 47 50 96Z"/><path fill="#72b943" d="M50 5L60 19L81 15L63 30L48 40L20 15L41 19Z"/><path stroke="#ffe596" strokeWidth="6" d="M34 49v2M60 48v2M48 66v2"/></>,
  kiwi: <><circle cx="50" cy="50" r="43" fill="#a6df44"/><circle cx="50" cy="50" r="14" fill="#fffac5" stroke="none"/><circle cx="50" cy="50" r="24" fill="none" strokeDasharray="2 11"/></>,
  banana: <path fill="#ffdf45" d="M9 60Q68 83 74 14L86 9Q106 72 44 88Q14 87 9 60Z"/>,
};

export function FoodIcon({ id }: { id: Food }) {
  const shine = useId();
  return <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
    <linearGradient id={shine} x2=".3" y2="1"><stop stopColor="white" stopOpacity=".63"/><stop offset="1" stopColor="white" stopOpacity="0"/></linearGradient>
    <g stroke="#763b24" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      {id in shapes ? shapes[id as keyof typeof shapes] :
        <path fill={scoops[id as keyof typeof scoops]} d="M9 62C-1 -7 101 -7 91 62Q105 87 77 82Q62 95 48 83Q32 94 21 82Q-4 87 9 62Z"/>}
    </g>
    <ellipse cx="33" cy={id === "banana" ? 72 : id === "cheese" || id === "cherry" ? 51 : 33} rx="13" ry="7" transform="rotate(-23 33 35)" fill={`url(#${shine})`}/>
  </svg>;
}

export function DishArt({ dish, layers, complete }: { dish: Dish; layers: Food[]; complete: boolean }) {
  const gold = useId();
  const bread = `url(#${gold})`;
  const icon = (id: Food, x: number, y: number, size: number) =>
    <svg key={id} x={x} y={y} width={size} height={size}><FoodIcon id={id}/></svg>;
  const top = 107 - layers.length * 14;
  return <svg viewBox="0 0 200 160" width="100%" height="100%" aria-hidden stroke="#793f27" strokeWidth="3" strokeLinejoin="round">
    <linearGradient id={gold} x2=".1" y2="1"><stop stopColor="#fff29b"/><stop offset=".55" stopColor="#ffbb49"/><stop offset="1" stopColor="#d87728"/></linearGradient>
    <ellipse cx="100" cy="142" rx="82" ry="12" fill="#773b232b" stroke="none"/>
    {dish === "pizza" && <>
      <rect x="4" y="8" width="192" height="144" rx="34" fill="#cb8147"/>
      <path stroke="#a96233" fill="none" d="M7 48Q99 40 193 48M7 111Q122 119 193 111"/>
      <ellipse cx="100" cy="78" rx="83" ry="69" fill={bread}/>
      <ellipse cx="100" cy="78" rx="72" ry="58" fill={layers.includes("cheese") ? "#ffe586" : layers.length ? "#ff7340" : "#ffe1a0"}/>
      {layers.map((id,i) => icon(id,[50,100,51,103][i],[34,34,77,77][i],48))}
    </>}
    {dish === "burger" && <>
      <rect x="29" y="102" width="142" height="36" rx="18" fill={bread}/>
      {layers.map((id,i) => <g key={id} transform={`translate(0 ${94-i*14})`}>
        {id === "lettuce" ? <path fill="#82ca41" d="M23 7Q30 -7 176 3Q197 28 153 15Q125 32 100 16Q78 34 52 15Q7 28 23 7Z"/> :
        id === "cheese" ? <path fill="#ffdc36" d="M21 2H179L149 25L110 12L68 29Z"/> :
        <rect x="25" width="150" height="22" rx="11" fill={id === "patty" ? "#994428" : "#ff5942"}/>}
      </g>)}
      {complete && <g transform={`translate(0 ${top})`}>
        <path d="M28 0C28 -59 172 -59 172 0Q100 11 28 0Z" fill={bread}/>
        <path stroke="#fff5ce" strokeWidth="5" strokeLinecap="round" d="M58 -16l4-3M78 -28l4 2M98 -15l3-4M117 -30l4 3M138 -16l4 2"/>
      </g>}
    </>}
    {dish === "cone" && <>
      <path fill={bread} d="M60 72H140L104 151Q100 158 96 151Z"/>
      <path stroke="#be702f" strokeWidth="2" d="M68 83l45 44M88 76l36 34M112 76l13 12M132 83l-45 44M112 76l-36 34M88 76L75 88"/>
      {layers.map((id,i) => id === "cherry" ? icon(id,86,layers.length === 4 ? 0 : 17,34) :
        icon(id, layers.length < 3 ? 66 : [45,91,68][i], [34,34,6][i],64))}
    </>}
    {dish === "cake" && <>
      <ellipse cx="100" cy="121" rx="93" ry="27" fill="#fff7dd"/>
      <path fill={bread} d="M28 70H172V112C172 144 28 144 28 112Z"/>
      <path fill="none" stroke="#fff0cb" strokeWidth="9" d="M30 98Q100 130 170 98"/>
      <ellipse cx="100" cy="70" rx="72" ry="26" fill={layers.length ? "#fff9ed" : "#ffdb83"}/>
      {layers.map((id,i) => icon(id,[75,31,116,78][i],[15,34,34,52][i],46))}
    </>}
  </svg>;
}
