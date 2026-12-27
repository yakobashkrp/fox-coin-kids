import { Mascot } from "../../components/mascot/Mascot";
import { ItemIcon } from "./Art";

const faces = {
  Котик: "#ffa243", Собачка: "#cc8751", Корова: "#fffcf6", Лошадка: "#c58049",
  Уточка: "#ffdf36", Петушок: "#fff9df", Лягушка: "#8bdb4d", "Белый медведь": "#fff",
};

function Face({ name }: { name: keyof typeof faces }) {
  const frog = name === "Лягушка";
  const bird = name === "Уточка" || name === "Петушок";
  const hoof = name === "Корова" || name === "Лошадка";
  return <g fill={faces[name]} stroke="#603c43" strokeWidth="3.5" strokeLinejoin="round">
    {[false,true].map(right => <g key={String(right)} transform={right ? "translate(100) scale(-1 1)" : ""}>
      {name === "Белый медведь" && <circle cx="20" cy="28" r="14"/>}
      {name === "Котик" && <path d="M11 50L9 6L44 29" />}
      {name === "Собачка" && <path d="M41 22Q4 2 3 57Q4 90 29 60Z" fill="#734230"/>}
      {name === "Корова" && <>
        <path d="M27 33Q12 23 22 5Q24 18 40 21" fill="#ffd868"/>
        <path d="M29 30Q-6 18 4 39Q17 56 29 42"/>
      </>}
      {name === "Лошадка" && <path d="M24 42Q6 -23 41 23"/>}
    </g>)}
    <ellipse cx="50" cy="56" rx={hoof ? 32 : 40} ry="36"/>
    {name === "Корова" && <ellipse cx="34" cy="45" rx="15" ry="18" fill="#4d4045"/>}
    {name === "Лошадка" && <path d="M23 20Q39 -2 76 18L53 34V24L29 36Z" fill="#783920"/>}
    {name === "Петушок" && <path d="M37 25Q17 0 43 11Q51 -6 58 12Q85 2 65 25Z" fill="#f64a40"/>}
    {[33,67].map(x => <g key={x} transform={"translate("+x+" "+(frog?28:46)+")"}>
      {frog && <circle r="17"/>}
      <ellipse rx="7" ry="9" fill="#332536" stroke="white" strokeWidth="2"/>
      <circle cx="-2" cy="-3" r="2" fill="white" stroke="none"/>
    </g>)}
    {hoof ? <>
      <ellipse cx="50" cy="74" rx="31" ry="20" fill={name === "Корова" ? "#ffaeb7" : "#ffe1ac"}/>
      <path d="M36 70h1M63 70h1" strokeWidth="7" strokeLinecap="round"/>
      <path d="M42 81Q50 87 58 81" fill="none"/>
    </> : bird ? <path d="M21 65Q50 45 79 65Q50 95 21 65Z" fill="#ff922d"/> :
    frog ? <path d="M21 55Q50 93 79 55Z" fill="#ff8584"/> : <>
      <ellipse cx="50" cy="69" rx="23" ry="17" fill="#fff4da" stroke="none"/>
      <path d="M42 60H58L50 67Z" fill="#452639"/>
      <path d="M36 71Q43 80 50 70Q57 80 64 71" fill="none"/>
      {name === "Котик" && <path d="M31 64L3 57M31 71L4 77M69 64L97 57M69 71L96 77"/>}
    </>}
  </g>;
}

const pictures = {
  Рыбка: <>
    <path d="M5 51Q33 6 73 43L95 24V76L73 58Q33 95 5 51" fill="#36bfe8" stroke="#216095" strokeWidth="4"/>
    <circle cx="27" cy="48" r="5" fill="#203648"/>
    <path d="M46 32Q60 50 46 69" fill="none" stroke="white" strokeWidth="7"/>
  </>,
  Трава: <path fill="#42a244" d="M17 91Q21 55 4 25Q31 37 36 61Q42 13 58 3L55 62Q72 28 95 24Q76 51 76 91Z"/>,
  Мёд: <>
    <rect x="14" y="21" width="72" height="71" rx="25" fill="#ffac21" stroke="#984d20" strokeWidth="4"/>
    <path d="M19 19H81" stroke="#bb6935" strokeWidth="15"/>
    <path d="M30 51L50 40L70 51V72L50 83L30 72Z" fill="#fff9b2"/>
  </>,
  Ферма: <>
    <path fill="#9bc743" d="M0 65H100V95H0Z"/>
    <path fill="#db5541" d="M16 90V42L50 15L84 42V90"/>
    <path fill="none" stroke="#673e39" strokeWidth="9" d="M5 49L21 22L50 10L79 22L95 49"/>
    <path stroke="#fff5d6" strokeWidth="5" fill="#944132" d="M33 90V52H67V90ZM33 90L67 52M33 52L67 90"/>
  </>,
  Лес: <>{[21,79,50].map(x => <g key={x} transform={"translate("+x+" "+(x===50?0:16)+")"}>
    <path d="M0 58V82" stroke="#8d4d2c" strokeWidth="10"/>
    <path d="M0 2L-21 43H-12L-26 68H26L12 43H21Z" fill={x===50?"#278754":"#72ba42"}/>
  </g>)}</>,
  Море: <>
    <circle cx="66" cy="27" r="20" fill="#ffbd34"/>
    {[36,50,64].map((y,i) => <path key={y} transform={"translate(0 "+y+")"} fill={["#71dbf8","#349de1","#245fa9"][i]}
      d="M0 0Q12 15 25 0Q37 15 50 0Q62 15 75 0Q87 15 100 0V24H0Z"/>)}
  </>,
  Арктика: <>
    <rect y="10" width="100" height="82" rx="12" fill="#78c8ef"/>
    <path fill="#4084c4" d="M0 61H100V90H0Z"/>
    <path fill="white" d="M5 67L21 31L37 49L59 14L87 61L97 71L44 84Z"/>
    <path fill="#b8f4ff" d="M59 14L55 59L87 61ZM5 67L44 84L97 71L46 90Z"/>
  </>,
};
export type WorldName = keyof typeof pictures | keyof typeof faces | "Козочка" | "Зайчик" | "Мишка" | "Морковка";

export function WorldIcon({ name }: { name: WorldName }) {
  if (name === "Морковка") return <ItemIcon id="carrot"/>;
  if (name === "Зайчик" || name === "Мишка" || name === "Козочка")
    return <Mascot avatarId={name === "Зайчик" ? "🐰" : name === "Мишка" ? "🐻" : "🐐"} mood="happy"/>;
  return <svg viewBox="0 0 100 100" aria-hidden>
    {name in faces ? <Face name={name as keyof typeof faces}/> : pictures[name as keyof typeof pictures]}
  </svg>;
}
