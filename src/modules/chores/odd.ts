import type { OddName } from "./OddArt";

type SetOfCards = { group: OddName[]; answer: OddName };
const sets: SetOfCards[] = [
  { group: ["Яблоко","Клубника","Вишня","Помидор","Арбуз"], answer: "Варежка" },
  { group: ["Лиса","Волк","Мишка","Зайчик","Ёж"], answer: "Корова" },
  { group: ["Пчела","Бабочка","Самолёт","Вертолёт","Воздушный шар"], answer: "Рыбка" },
  { group: ["Шапка","Варежка","Санки","Снежинка","Шарф"], answer: "Очки" },
  { group: ["Корабль","Лодка","Парусник","Катер","Подлодка"], answer: "Паровоз" },
  { group: ["Чашка","Тарелка","Ложка","Вилка","Чайник"], answer: "Карандаш" },
  { group: ["Гитара","Барабан","Дудочка","Маракас","Пианино"], answer: "Молоток" },
  { group: ["Морковь","Тыква","Огурец","Лук","Капуста"], answer: "Вишня" },
  { group: ["Котик","Рыбка","Лиса","Пчела","Бабочка"], answer: "Вертолёт" },
  { group: ["Котик","Собачка","Корова","Лошадка","Козочка"], answer: "Волк" },
  { group: ["Яблоко","Груша","Виноград","Клубника","Арбуз"], answer: "Лук" },
  { group: ["Корабль","Паровоз","Вертолёт","Самолёт","Катер"], answer: "Гитара" },
  { group: ["Шапка","Шарф","Варежка","Очки","Носок"], answer: "Чашка" },
  { group: ["Лиса","Зайчик","Корова","Лошадка","Собачка"], answer: "Рыбка" },
  { group: ["Пчела","Бабочка","Лиса","Ёж","Рыбка"], answer: "Подлодка" },
];

export function createOddDeck(pool = sets) {
  const queue: SetOfCards[] = [];
  let last: SetOfCards | undefined;
  function peek(count: number) {
    while (queue.length < count) {
      const batch = [...pool];
      for (let i = batch.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [batch[i], batch[j]] = [batch[j], batch[i]];
      }
      if (batch[0] === (queue.at(-1) ?? last)) [batch[0], batch[1]] = [batch[1], batch[0]];
      queue.push(...batch);
    }
    return queue.slice(0, count);
  }
  return {
    peek,
    commit(rounds: SetOfCards[]) {
      if (queue[0] !== rounds[0]) return;
      last = queue.splice(0, rounds.length).at(-1);
    },
  };
}

export const advancedOdd = createOddDeck();
export const simpleOdd = createOddDeck([
  { group: ["Яблоко","Груша","Виноград"], answer: "Паровоз" },
  { group: ["Котик","Собачка","Корова"], answer: "Яблоко" },
  { group: ["Яблоко","Клубника","Вишня"], answer: "Котик" },
]);
