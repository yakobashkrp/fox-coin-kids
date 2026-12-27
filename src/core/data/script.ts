export const AUDIO_SCRIPT = {
  chores_welcome:
    "Выбери, чем займёмся! Соберём урожай, уберём игрушки или приготовим пирог?",
  welcome: "Привет! Я Лисёнок Тим. Давай поиграем и обустроим мой домик!",
  friend_welcome: "Привет! Давай поиграем и обустроим мой домик!",
  hungry_hint: "Ой, животик урчит! Давай сходим в магазин за вкусной едой.",
  chore_start_harvest:
    "Помоги собрать урожай! Складывай яблоки и морковки в свои корзинки.",
  chore_start_tidy: "Ого, какой беспорядок! Давай уберём все игрушки на место.",
  chore_start_kitchen: "Время готовить! Собери вкусный пирог по картинке.",
  chores_senior: "Выбери дело! Под звёздочками тебя ждут игры с монетками.",
  chore_start_cashier: "Ты кассир! Отложи сдачу и нажми на галочку.",
  cashier_retry: "Из денег покупателя вычти цену. Сколько вернуть?",
  cashier_right: "Верно! Сдача точная!",
  chore_start_exchange: "Разменяй монетки! Положи столько же на правую чашу.",
  exchange_retry: "Справа тяжелее! Нажми на лишнюю монетку.",
  exchange_right: "Ровно! С обеих сторон поровну!",
  chore_start_deal: "Где дешевле? Выбери прилавок, где нужно меньше монеток.",
  deal_bundle: "Что дешевле? Купить всё вместе или по отдельности?",
  deal_retry: "Посмотри внимательнее, где монеток меньше!",
  deal_right: "Отлично! Тебе удалось сэкономить!",
  chore_done: "Ура, ты отлично потрудился! Держи заслуженные монетки!",
  shop_welcome:
    "Добро пожаловать в магазин! Слева — то, что нужно, а справа — игрушки.",
  shop_not_enough:
    "На это пока не хватает монеток. Давай ещё потрудимся или подкопим!",
  shop_count: "{number}!",
  shop_bought_need: "Ням-ням! Как вкусно, спасибо за заботу!",
  shop_bought_want: "Ух ты, какая классная штука! Поставлю её в своей комнате!",
  shop_change: "Отлично! А вот твоя сдача — {amount}!",
  piggy_welcome:
    "Это наша копилка-мечта! Перекладывай сюда монетки, чтобы накопить на большую цель.",
  piggy_drop: "Дзинь! Монетка в копилке! Мы стали ещё ближе к мечте!",
  piggy_choose: "Выбери мечту! Самокат, качели или домик на дереве?",
  piggy_ready: "Уже хватает! Нажми на подарок!",
  piggy_withdraw: "Монетка вернулась в кошелёк!",
  piggy_earn: "Пойдём заработаем ещё монеток!",
  event_tire: "У самоката спустило колесо! Нужен насос — две монеты.",
  event_patch: "На рюкзачке разошлась молния! Починка — три монеты.",
  event_wallet: "Давай заплатим из кошелька!",
  event_bank: "Нам поможет запас в копилке!",
  event_both: "Возьмём монетки из кошелька и добавим из копилки!",
  event_done: "Всё починили! Здорово, когда есть монетки про запас!",
  piggy_goal_reached: "Ура-а-а! Ты накопил! Вот это терпение! Мечта сбылась!",
  parent_bonus:
    "Ого! Тебе прилетел сундучок с монетками за помощь дома! Молодец!",
  sleep_time:
    "Тим сегодня так хорошо потрудился, что пора спать. До скорой встречи!",
  shop_too_many:
    "Ой, монеток слишком много! Нажми на лишние, чтобы убрать обратно",
} as const;

export type Cue = keyof typeof AUDIO_SCRIPT;
export type Line =
  | { key: Exclude<Cue, "shop_count" | "shop_change"> }
  | { key: "shop_count" | "shop_change"; value: number };

const numbers = [
  "Ноль",
  "Один",
  "Два",
  "Три",
  "Четыре",
  "Пять",
  "Шесть",
  "Семь",
  "Восемь",
  "Девять",
  "Десять",
  "Одиннадцать",
  "Двенадцать",
  "Тринадцать",
  "Четырнадцать",
  "Пятнадцать",
  "Шестнадцать",
  "Семнадцать",
  "Восемнадцать",
  "Девятнадцать",
  "Двадцать",
];

// Генератор и запасной синтез используют одинаковые тексты и склонения.
export function phrase(line: Line) {
  if (!("value" in line)) return AUDIO_SCRIPT[line.key];
  const n = line.value;
  const number = numbers[n] ?? String(n);
  if (line.key === "shop_count")
    return AUDIO_SCRIPT.shop_count.replace("{number}", number);
  const form = new Intl.PluralRules("ru-RU").select(n);
  const noun =
    form === "one" ? "монетка" : form === "few" ? "монетки" : "монеток";
  const count = n === 1 ? "одна" : n === 2 ? "две" : number.toLowerCase();
  return AUDIO_SCRIPT.shop_change.replace("{amount}", count + " " + noun);
}

export function voiceFile(line: Line) {
  if (!("value" in line)) return line.key + ".mp3";
  const prefix = line.key === "shop_count" ? "count" : "shop_change";
  return `${prefix}_${line.value}.mp3`;
}

export function voiceScript() {
  const files: Record<string, string> = {};
  for (const key of Object.keys(AUDIO_SCRIPT) as Cue[]) {
    if (key === "shop_count" || key === "shop_change") {
      for (let value = 1; value < numbers.length; value++) {
        const line = { key, value };
        files[voiceFile(line)] = phrase(line);
      }
      // У шаблонов файл с именем ключа содержит пример для одной монеты.
      files[key + ".mp3"] = phrase({ key, value: 1 });
    } else files[voiceFile({ key })] = phrase({ key });
  }
  return files;
}
