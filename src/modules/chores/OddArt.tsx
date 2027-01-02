import { ItemIcon } from "./Art";
import { FoodIcon } from "./CafeArt";
import { WorldIcon } from "./WorldIcon";

const red = "#f55946", blue = "#77cde8", gold = "#ffcc53", green = "#85c957";
const milk = "#fff6dc", wood = "#cc8050", ink = "#673c2b", pink = "#fc92a0";
function canine(coat: string) {
  return <>
    <path fill={coat} d="M11 53 9 9 36 26Q50 21 64 26L91 9 89 53 50 90Z"/>
    <path fill={milk} d="M11 53Q40 53 50 75Q60 53 89 53L50 90Z"/>
    <path fill={ink} d="M43 76H57L50 84Z"/>
    <path strokeWidth="8" d="M33 45v2m34-2v2"/>
  </>;
}
const drawings = {
  Лиса: canine("#ff9238"), Волк: canine("#91a6b6"),
  Ёж: <><path fill={wood} d="M8 73 4 46 15 50 11 24 28 32 34 10 45 26 61 9 65 29 80 23 74 58 60 83H20Z"/>
    <path fill={milk} d="M41 79Q31 32 69 40L94 68Q88 86 41 79Z"/><path strokeWidth="8" d="M63 55h1m27 11h1"/></>,
  Арбуз: <><path fill={green} d="M5 31H95A45 45 0 0 1 5 31Z"/><path fill={red} d="M13 31H87A37 37 0 0 1 13 31Z"/><path d="M30 42l2 5m17 6v5m18-16-2 5"/></>,
  Варежка: <><path fill={red} d="M29 78 8 52Q6 35 27 43V27C27 0 78 0 78 27V78Z"/><rect x="25" y="73" width="56" height="18" rx="6" fill={milk}/><path stroke={milk} d="M44 41h18m-9-9v18"/></>,
  Пчела: <><path fill={blue} d="M50 47C-11 24 37-14 50 40C66-14 110 27 50 47Z"/><ellipse fill={gold} cx="49" cy="59" rx="39" ry="24"/><path strokeWidth="9" d="M30 41v36m19-37v38m21-26v1"/><path d="M87 59h9"/></>,
  Бабочка: <><path fill={pink} d="M50 40C-2-22-4 47 23 53C-7 86 32 103 50 67C68 103 107 86 77 53C104 47 102-22 50 40Z"/><path d="M38 9 50 28 62 9M50 28V76"/>{[26,74].map(x=><circle key={x} cx={x} cy="35" r="9" fill={gold}/>)}</>,
  Самолёт: <path fill={blue} d="M42 37Q42-17 58 18V37L94 58V69L58 59V76L71 86V94L50 89 29 94V86L42 76V59L6 69V58Z"/>,
  Вертолёт: <><path d="M26 15H87M56 15V32M37 70V82M74 70V82M24 83H86L92 78"/><path fill={red} d="M32 47Q40 22 70 33Q92 40 94 61Q91 72 76 72H48Q34 71 32 60L7 54V31H15L20 44Z"/><path fill={blue} d="M64 33Q84 34 92 56H64Z"/></>,
  "Воздушный шар": <><path fill={red} d="M36 67C-44-15 144-15 64 67Z"/><path fill={gold} d="M44 67C13-16 87-16 56 67Z"/><path fill={wood} d="M38 68 42 91H58L62 68M40 78H60"/></>,
  Шапка: <><circle cx="50" cy="16" r="12" fill={milk}/><path fill={blue} d="M14 70Q23-20 86 70Z"/><rect x="9" y="65" width="82" height="22" rx="8" fill={gold}/></>,
  Санки: <><path fill={wood} d="M18 32H91V47H18ZM29 48V72H39V48ZM69 48V72H79V48Z"/><path stroke={red} strokeWidth="7" d="M91 74H21Q5 74 8 56"/></>,
  Снежинка: <g stroke="#398fb7" strokeWidth="6">{[0,60,120,180,240,300].map(angle=><path key={angle} transform={`rotate(${angle} 50 50)`} d="M50 50V7M37 16 50 28 63 16"/>)}</g>,
  Шарф: <><path fill={red} d="M25 41V87H48V41M53 41 65 79 87 73 75 39"/><rect fill={gold} x="12" y="14" width="76" height="33" rx="13"/><path d="M28 88v6m9-6v6m9-6v6M24 16v28m11-28v28"/></>,
  Очки: <><path fill="#53415d" d="M5 35H44Q44 87 11 63ZM56 35H95L89 63Q56 87 56 35Z"/><path d="M44 41H56"/><path stroke={milk} d="M18 51l7-8m43 8 7-8"/></>,
  Носок: <><path fill={pink} d="M43 11H80V70Q80 90 61 90H19Q2 74 19 62L43 55Z"/><path d="M43 24H80M43 33H80M30 61V89"/></>,
  Корабль: <><path fill={red} d="M38 11H54V37H38Z"/><path fill={milk} d="M19 59V33H68V46H81V59Z"/><path fill={blue} d="M5 57H95L75 82H21Z"/><path strokeWidth="7" d="M31 45h1m13 0h1m13 0h1"/></>,
  Лодка: <><path fill={wood} d="M5 43H95L75 70H24ZM14 54H86"/><path fill={gold} d="M72 14 42 59 31 60 18 80 34 89 47 68 45 62 78 18Z"/></>,
  Парусник: <><path fill={wood} d="M7 67H93L75 86H24Z"/><path fill={milk} d="M49 8 12 59H49ZM57 21 85 59H57Z"/><path fill={red} d="M49 8H76L49 20Z"/></>,
  Катер: <><path fill={blue} d="M24 49 38 23H56L79 49Z"/><path fill={red} d="M6 49 95 40 71 71H15Z"/><path stroke={milk} d="M21 58 70 54"/></>,
  Подлодка: <><path strokeWidth="8" d="M48 39V18H61"/><path fill={gold} d="M22 48C51 12 96 36 94 57S48 92 22 66L6 79V36Z"/>{[44,69].map(x=><circle key={x} cx={x} cy="55" r="9" fill={blue}/>)}</>,
  Чашка: <><circle cx="76" cy="50" r="18" strokeWidth="8"/><path fill={blue} d="M9 29H73Q73 86 41 86T9 29Z"/><ellipse cx="41" cy="29" rx="32" ry="8" fill={wood}/></>,
  Тарелка: <><circle cx="50" cy="50" r="43" fill={blue}/><circle cx="50" cy="50" r="32" fill={milk}/></>,
  Ложка: <path fill={blue} d="M45 49C10-8 90-8 55 49L59 86Q50 99 41 86Z"/>,
  Вилка: <path fill={blue} d="M31 8V40L44 51 42 89Q50 98 58 89L56 51 69 40V8L58 34H54L50 8 46 34H42Z"/>,
  Чайник: <><circle cx="74" cy="56" r="20" strokeWidth="8"/><path fill={red} d="M29 45 6 33 27 75Q51 94 78 75Q90 56 70 34H36Z"/><path fill={gold} d="M30 34Q52 5 76 34ZM52 20V12"/></>,
  Карандаш: <><path fill={gold} d="M9 91 18 63 73 8 92 27 37 82Z"/><path fill={milk} d="M9 91 18 63 37 82ZM61 20 80 39"/></>,
  Гитара: <><path fill={wood} d="M43 40 79 5 94 19 58 54Q65 70 49 72C29 131-32 55 28 50Q30 34 43 40Z"/><circle cx="35" cy="63" r="10" fill={ink}/></>,
  Барабан: <><path fill={red} d="M11 39H89V79Q50 99 11 79Z"/><path stroke={gold} d="M16 49 31 80 50 54 69 80 84 49"/><ellipse cx="50" cy="39" rx="39" ry="12" fill={milk}/><path strokeWidth="6" d="M11 8 42 38M89 8 58 38"/></>,
  Дудочка: <><path fill={gold} d="M6 43H54L91 18V82L54 57H6ZM17 43V57"/><path strokeWidth="7" d="M29 33V43M43 33V43"/></>,
  Маракас: <><path fill={wood} d="M42 46 10 84Q9 94 20 93L55 56Z"/><ellipse cx="62" cy="37" rx="25" ry="33" transform="rotate(43 62 37)" fill={red}/><path stroke={gold} strokeWidth="8" d="M50 19 78 47"/></>,
  Пианино: <><rect fill={milk} x="6" y="23" width="88" height="55" rx="5"/>{[24,41,59,76].map(x=><g key={x}><path d={`M${x} 24V77`}/><rect x={x-4} y="24" width="8" height="30" fill={ink}/></g>)}</>,
  Молоток: <><path fill={wood} d="M42 32H58V91H42Z"/><path fill="#97a6ae" d="M10 13H63L91 34 60 29V40H10Z"/></>,
  Огурец: <><path fill={green} d="M8 69Q10 45 67 11C86 1 102 24 85 42Q24 119 8 69Z"/><path d="M29 64h1m13-14h1m12 2h1m8-23h1"/></>,
  Лук: <><path fill={gold} d="M50 14C41 36 9 34 14 65S87 96 86 61Q85 40 50 14Z"/><path d="M42 6 50 17 58 6M46 34Q22 64 47 83M56 34Q77 66 56 83"/></>,
  Капуста: <><circle fill="#c9ed87" cx="50" cy="48" r="38"/><path fill={green} d="M52 89Q2 90 7 37Q53 43 52 89ZM45 89Q45 43 93 36Q97 89 45 89Z"/><path d="M27 60 44 80M70 60 54 80"/></>,
};
const existing = {
  Яблоко: <ItemIcon id="apple"/>, Груша: <ItemIcon id="pear"/>, Виноград: <ItemIcon id="grape"/>,
  Морковь: <ItemIcon id="carrot"/>, Тыква: <ItemIcon id="pumpkin"/>, Паровоз: <ItemIcon id="train"/>,
  Помидор: <FoodIcon id="tomato"/>, Клубника: <FoodIcon id="strawberry"/>, Вишня: <FoodIcon id="cherry"/>,
  Котик: <WorldIcon name="Котик"/>, Корова: <WorldIcon name="Корова"/>, Собачка: <WorldIcon name="Собачка"/>,
  Лошадка: <WorldIcon name="Лошадка"/>, Козочка: <WorldIcon name="Козочка"/>, Рыбка: <WorldIcon name="Рыбка"/>,
  Мишка: <WorldIcon name="Мишка"/>, Зайчик: <WorldIcon name="Зайчик"/>,
};
export type OddName = keyof typeof existing | keyof typeof drawings;
export function OddArt({ name }: { name: OddName }) {
  if (name in existing) return existing[name as keyof typeof existing];
  return <svg viewBox="0 0 100 100" aria-hidden fill="none" stroke={ink} strokeWidth="4"
    strokeLinecap="round" strokeLinejoin="round">{drawings[name as keyof typeof drawings]}</svg>;
}
