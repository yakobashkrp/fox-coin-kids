export type Speaker = "fox" | "shopkeeper" | "customer";
type Speech = { text: string; ttsText?: string; speaker?: Speaker };

export const AUDIO_SCRIPT = {
  toddler_harvest: "Выбери плод, потом корзинку с такой картинкой.",
  toddler_tidy: "Выбери игрушку, потом коробку с такой картинкой.",
  toddler_kitchen: "Сделаем пиццу по картинкам. Сначала помидор, потом сыр.",
  toddler_tree: "Выбери игрушку для ёлочки!",
  toddler_balance: "Где больше яблочек?",
  toddler_memory: "Найди две одинаковые картинки!",
  toddler_winter: "Чем укутать шею зимой?",
  toddler_lunch: "Что согреет нас за обедом? Суп или ягодный пирог?",
  toddler_rain: "Что укроет от дождя?",
  toddler_retry: "Давай вместе! Смотри, вот здесь!",
  toddler_won: "У тебя получилось, держи монетку!",
  toddler_cashier: "Положи в кассу одну монетку!",
  toddler_exchange: "Где столько же монеток?",
  toddler_deal: "Где меньше монеток?",
  toddler_shop: "Что купим?",
  toddler_learn: "Давай учиться!",
  toddler_chores: "Выбери игру!",
  colors_intro: "Найди ведёрко такого же цвета.",
  mix_intro: "Какой цвет получится, если смешать эти краски?",
  shade_intro: "Найди точно такой же оттенок.",
  count_intro: "Нажимай на ягодки и считай со мной.",
  count_many: "Где много ягодок?",
  count_one: "Где одна ягодка?",
  count_number: "Сколько морковок? Выбери число.",
  count_add: "Сколько яблок вместе?",
  count_sub: "Сколько яблок осталось?",
  count_ten: "Сколько яблок не хватает до десяти?",
  shapes_intro: "Выбери фигуру, которая подходит по форме.",
  shapes_object: "На какую фигуру похож предмет?",
  shapes_build: "Собери домик по образцу. Найди подсвеченную деталь.",
  clean_touch: "Проведи пальчиком по пылинкам и мусору!",
  clean_tools: "Вытри пятна губкой, а мусор отправь в ведро!",
  clean_sweep: "Выбери губку, веник или ведро. Наведём порядок!",
  clean_hint: "Попробуй другой инструмент!",
  clean_won: "Как чисто! Спасибо тебе!",
  animal_sound: "Послушай, кто так говорит?",
  animal_food: "Чем угостим нашего друга?",
  animal_home: "Где живёт этот зверёк?",
  logic_bear: "Покажи большого мишку!",
  logic_car: "Покажи маленькую машинку!",
  logic_apple: "Где большое яблоко?",
  logic_order: "Нажимай по порядку, от маленького к большому!",
  logic_odd: "Найди лишний предмет!",
  logic_next: "Что будет дальше?",
  register_exact: "Собери цену товара и нажми на галочку!",
  register_change: "Покупатель дал больше. Отсчитай сдачу и нажми на галочку!",
  register_retry: "Попробуй посчитать ещё раз!",
  register_right: { text: "Всё верно! Спасибо!", speaker: "customer" },
  letters_first: "С какой буквы начинается слово?",
  letters_build: "Собери слово по буквам!",
  letters_retry: "Послушай слово ещё раз!",
  word_cat: "Кот.",
  word_house: "Дом.",
  word_ball: "Мяч.",
  word_moon: "Луна.",
  word_fish: "Рыба.",
  word_duck: "Утка.",
  word_cheese: "Сыр.",
  word_juice: "Сок.",
  goat_hello: "Ме-е-е! Привет! Попрыгаем вместе?",
  goat_horns: "Смотри, какие у меня рожки! Как два месяца!",
  goat_grass: "Ме-е-е! А ты любишь щекотать нос травинкой?",
  goat_jump: "С кочки на кочку! Прыг-скок!",
  shop_pets: "С кем сегодня поиграем?",
  window_winter: "Ух ты, снежинки водят хоровод!",
  window_spring: "Поймай розовый лепесток!",
  window_summer: "Смотри, радуга! Дотянемся?",
  window_autumn: "Ой, листочки танцуют!",
  tree_spring: "Тише, в домике поёт скворец!",
  tree_summer: "М-м-м, как пахнут яблочки!",
  tree_autumn: "Фонарики сияют, как светлячки!",
  tree_play: "Ёлочка, зажгись! Смотри, снежинки!",
  tree_intro: "Посмотри, как чередуются игрушки. Какой не хватает?",
  tree_budget: "У нас десять монеток. Выбери три украшения. Оставь четыре монетки на звезду!",
  tree_retry: "Посмотри на ряд ещё раз. Что дальше?",
  tree_cheaper: "Давай выберем подешевле, чтобы хватило на всё!",
  tree_top: "А теперь поставь звезду на макушку!",
  tree_won: "Ура! Ёлка наряжена! Загляни в комнату!",
  workshop_intro: "Выбери дело! Соберём урожай, наведём порядок или приготовим что-нибудь вкусное?",
  welcome: "Привет! Я Лисёнок Тим. Давай поиграем и обустроим мой домик!",
  friend_welcome: "Привет! Давай поиграем и обустроим мой домик!",
  hungry_hint: "Ой, животик урчит! Давай сходим в магазин за вкусной едой.",
  harvest_intro: "Соберём урожай! На каждой корзинке есть картинка. Найди такую же!",
  tidy_intro: "Наведём порядок! Разложи вещи по коробкам.",
  cake_intro: "Сделаем тортик! Возьми корж, добавь варенье и укрась клубникой.",
  salad_intro: "Соберём фруктовый салат! Сначала яблоко, потом груша и виноград.",
  pizza_intro: {
    speaker: "fox",
    text: "Готовим пиццу! На тесто положи помидор, а сверху сыр.",
    ttsText: "Готовим пиццу! На те́сто положи помидор, а сверху сыр.",
  },
  balance_intro: "Сколько яблок добавить справа, чтобы весы выровнялись?",
  balance_sum: "Выбери гирьку, чтобы на обеих чашах получилось поровну.",
  memory_intro: "Открывай по две карточки. Найди одинаковые картинки!",
  memory_sum: "Найди для каждого товара монетки ровно по цене!",
  packing_intro: "Идём гулять зимой! Что нужно — в сердечко, что хочется — в звёздочку.",
  packing_rain: "Идём на пикник в дождь! В сердечко — нужное, в звёздочку — то, что хочется.",
  packing_food: "На пикнике проголодаемся. Еду положим к сердечку!",
  packing_cover: "Зонтик укроет нас от дождя. Он нам нужен!",
  packing_fun: "Поиграть весело! Игрушки положим к звёздочке.",
  packing_sun: "Солнышко спряталось. Без тёмных очков обойдёмся!",
  list_intro: "Поможешь собрать всё по картинкам? Получишь две монетки!",
  list_done: "Всё по списку! Две монетки тебе в подарок!",
  piggy_growth: "Пока зверёк спал, в копилке выросла ещё одна монетка!",
  chores_senior: "Выбери дело! Под звёздочками тебя ждут игры с монетками.",
  chore_start_cashier: "Ты кассир! Отложи сдачу и нажми на галочку.",
  cashier_retry: "Из денег покупателя вычти цену. Сколько вернуть?",
  cashier_right: { text: "Верно! Сдача точная!", speaker: "customer" },
  customer_thanks: { text: "Спасибо за сдачу! До встречи!", speaker: "customer" },
  customer_count: { text: "Всё сходится! Спасибо!", speaker: "customer" },
  chore_start_exchange: "Разменяй монетки! Положи столько же на правую чашу.",
  exchange_retry: "Справа тяжелее! Нажми на лишнюю монетку.",
  exchange_right: "Ровно! С обеих сторон поровну!",
  chore_start_deal: "Где дешевле? Выбери прилавок, где нужно меньше монеток.",
  deal_bundle: "Что дешевле? Купить всё вместе или по отдельности?",
  deal_retry: "Посмотри внимательнее, где монеток меньше!",
  deal_right: "Отлично! Тебе удалось сэкономить!",
  chore_done: "Ура, ты отлично потрудился! Держи заслуженные монетки!",
  shop_welcome: { text: "Добро пожаловать в магазин! Слева — то, что нужно, а справа — игрушки.", speaker: "shopkeeper" },
  shop_not_enough:
    "На это пока не хватает монеток. Давай ещё потрудимся или подкопим!",
  shop_count: "{number}!",
  shop_bought_need: "Ням-ням! Как вкусно, спасибо за заботу!",
  shop_bought_want: "Ух ты, какая классная штука! Поставлю её в своей комнате!",
  shop_change: { text: "Отлично! А вот твоя сдача — {amount}!", speaker: "shopkeeper" },
  piggy_welcome:
    "Это наша копилка-мечта! Перекладывай сюда монетки, чтобы накопить на большую цель.",
  piggy_drop: "Дзинь! Монетка в копилке! Мы стали ещё ближе к мечте!",
  big_dream: "Выбери мечту! Велосипед, ракета или замок?",
  dream_bike: "Копим на велосипед! Поедем кататься!",
  dream_rocket: "Копим на ракету! Полетим к звёздам!",
  dream_castle: "Копим на замок! С башенками!",
  dream_bike_preview: "Представляешь, как мы помчимся наперегонки с ветром?",
  dream_rocket_preview: "Вот бы слетать на Луну и попрыгать там вместе!",
  dream_castle_preview: "А давай играть в прятки в замке! Чур, я ищу!",
  dream_bike_play: "Дзинь-дзинь! Держись, поехали!",
  dream_rocket_play: "Три, два, один! Ура, летим!",
  dream_castle_play: "Ух ты! Салют над нашим замком!",
  dream_scooter_play: "Разок оттолкнёмся и покатимся!",
  dream_treehouse_play: "В окошке свет! Заходи в гости!",
  dream_swing_play: "Выше, выше! Ещё разок?",
  want_ball_play: "Прыг-скок! Лови мячик!",
  want_car_play: "Бип-бип! Подвезти тебя?",
  want_helicopter_play: "Винт закрутился! Взлетаем!",
  need_umbrella_play: "Кап-кап! Под зонтиком нам сухо!",
  piggy_almost: "Осталось совсем чуть-чуть!",
  sticker_unlocked: "Загляни в альбом! Там пополнение!",
  shop_wear: "Выбери наряд для меня!",
  shop_decor: "Давай украсим комнату!",
  bought_wear: "Нажми на обновку, чтобы примерить!",
  bought_decor: "Нажми на покупку, чтобы поставить её в комнате!",
  dressed: "Как мне идёт!",
  placed: "Как уютно!",
  put_away: "Уберём до следующего раза!",
  album: "Это твои наклейки! Нажми на яркую картинку.",
  sticker_coin: "Первая заработанная монетка!",
  sticker_three: "Три дела готовы!",
  sticker_ten: "Целых десять дел!",
  sticker_buy: "Твоя первая покупка!",
  sticker_full: "Животик полон!",
  sticker_save: "Первая монетка в копилке!",
  sticker_wear: "Первый наряд!",
  sticker_decor: "Первое украшение для комнаты!",
  sticker_story: "Ты помог мне сделать выбор!",
  sticker_dream: "Мечта сбылась!",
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
    "Ой, монеток слишком много! Нажми на лишние, чтобы убрать обратно.",
  hello: "Привет! Как здорово, что мы снова вместе!",
  hello_play: "Ура, ты здесь! Во что поиграем?",
  well_done: "Вот это работа! Слышишь, как звенят твои монетки?",
  reward: "Здорово получилось! Эти монетки ты заработал!",
  retry: "Попробуем ещё раз? Посмотри на картинки.",
  retry_slow: "Давай не спеша. Какая картинка подходит?",
  retry_help: "Почти получилось! Сверимся с картинкой.",
  yummy: "М-м-м, вкусно! Спасибо, что покормил меня!",
  full: "Ням! Мой животик очень рад!",
  tip: "Дзынь! Угадай, что звенит у меня в кармашке?",
  tip_pair: "Одна монетка и ещё одна — уже две!",
  tip_dream: "По монетке каждый день — и мечта всё ближе!",
  tip_price: "Увидел ценник? Давай посчитаем монетки!",
  tip_free: "Знаешь, сколько стоит обнимашка? Нисколько!",
  tip_change: "Дашь две монетки за яблоко за одну — одну получишь обратно!",
  tip_wait: "Хочется игрушку? Можно подумать до завтра!",
  tip_save: "Копилка любит завтракать монетками. Дзинь!",
  rain: "Зонтик порвался! Зашьём его за две монетки или купим новый за пять?",
  rain_fix: "Ни капли не капает! Мы сберегли три монетки.",
  rain_buy: "Новый зонтик у нас в комнате! Он стоил пять монеток.",
  bubbles: "Купим мыльные пузыри за две монетки или положим две в копилку?",
  bubbles_buy: "Две монетки за целую радугу пузырей! Лови!",
  bubbles_save: "Дзинь, дзинь! В копилке на две монетки больше.",
  friend: "Зайке не хватает двух монеток на билет. Дадим ему две или поиграем вместе в мяч бесплатно?",
  friend_help: "Зайка купил билет! А потом подарил нам одну счастливую монетку.",
  friend_play: "Мяч у нас уже есть. Играем вместе, а монетки целы!",
  lunch: "Пора обедать! Возьмём суп за две монетки или леденец за одну?",
  lunch_soup: "Суп согрел животик! Две монетки ушли на обед.",
  lunch_candy: "Леденец сладкий, но для обеда нужен ещё и суп.",
  book: "Хочется сказку. Купим книгу за три монетки или возьмём в библиотеке бесплатно?",
  book_buy: "Теперь книжка наша! Можно читать её каждый вечер.",
  book_borrow: "Три монетки остались у нас. Прочтём и вернём книгу!",
  birthday: "У друга праздник! Нарисуем открытку сами бесплатно или купим за две монетки?",
  birthday_draw: "Друг узнал себя на рисунке! Все монетки остались у нас.",
  birthday_card: "Две монетки за открытку. Подпишем её для друга!",
  thirst: "Жарко! Купим сок за две монетки или нальём воды дома бесплатно?",
  thirst_juice: "Какой прохладный сок! За него мы отдали две монетки.",
  thirst_water: "Водичка освежает! А две монетки мы сберегли.",
  picnic: "Что возьмём на пикник? Яблоко за одну монетку или пирог за три?",
  picnic_apple: "Хрум! Перекусили и сэкономили две монетки.",
  picnic_pie: "За три монетки у нас целый пирог! Угостим друзей.",
  kite: "Запустим воздушного змея? Купим бумагу за монетку и сделаем сами или возьмём готового за четыре?",
  kite_make: "Наш змей летит! Мы сберегли три монетки.",
  kite_buy: "Четыре монетки за готового змея. Бежим запускать!",
  fair: "На ярмарке карусель! Отложим монетку в копилку или прокатимся за монетку?",
  fair_save: "Монетка в копилке! Ещё шажок к мечте.",
  fair_ride: "Ух, как кружится карусель! Один круг за одну монетку.",
} as const satisfies Record<string, string | Speech>;

export type Cue = keyof typeof AUDIO_SCRIPT;
export const variants = {
  welcome: ["welcome", "hello", "hello_play"],
  friend_welcome: ["friend_welcome", "hello", "hello_play"],
  chore_done: ["chore_done", "well_done", "reward"],
  retry: ["retry", "retry_slow", "retry_help"],
  shop_bought_need: ["shop_bought_need", "yummy", "full"],
  cashier_right: ["cashier_right", "customer_thanks", "customer_count"],
  goat_hello: ["goat_hello", "goat_horns", "goat_grass", "goat_jump"],
  tip: ["tip", "tip_pair", "tip_dream", "tip_price", "tip_free", "tip_change", "tip_wait", "tip_save"],
} as const satisfies Partial<Record<Cue, Cue[]>>;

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
  if (!("value" in line)) {
    const entry = AUDIO_SCRIPT[line.key];
    return typeof entry === "string" ? entry : entry.text;
  }
  const n = line.value;
  const number = numbers[n] ?? String(n);
  if (line.key === "shop_count")
    return AUDIO_SCRIPT.shop_count.replace("{number}", number);
  const form = new Intl.PluralRules("ru-RU").select(n);
  const noun =
    form === "one" ? "монетка" : form === "few" ? "монетки" : "монеток";
  const count = n === 1 ? "одна" : n === 2 ? "две" : number.toLowerCase();
  return AUDIO_SCRIPT.shop_change.text.replace("{amount}", count + " " + noun);
}

export function voiceFile(line: Line) {
  if (!("value" in line)) return line.key + ".mp3";
  const prefix = line.key === "shop_count" ? "count" : "shop_change";
  return `${prefix}_${line.value}.mp3`;
}

const stress: Record<string, string> = {
  леденец: "ледене́ц", леденца: "леденца́", леденцу: "леденцу́",
  леденцом: "леденцо́м", леденцы: "леденцы́",
};

export function pronunciation(text: string) {
  return text.replace(/\p{L}+/gu, word => {
    const key = word.toLowerCase();
    return Object.hasOwn(stress, key) ? word[0] + stress[key].slice(1) : word;
  });
}

export function voiceScript(speakers: Record<string, Speaker> = {}) {
  const files: Record<string, string> = {};
  for (const key of Object.keys(AUDIO_SCRIPT) as Cue[]) {
    const entry: Speech | string = AUDIO_SCRIPT[key];
    const speaker = typeof entry === "string" ? "fox" : entry.speaker ?? "fox";
    speakers[key + ".mp3"] = speaker;
    if (key === "shop_count" || key === "shop_change") {
      for (let value = 1; value < numbers.length; value++) {
        const line = { key, value };
        speakers[voiceFile(line)] = speaker;
        files[voiceFile(line)] = phrase(line);
      }
      // У шаблонов файл с именем ключа содержит пример для одной монеты.
      files[key + ".mp3"] = phrase({ key, value: 1 });
    } else files[voiceFile({ key })] = pronunciation(typeof entry === "string" ? entry : entry.ttsText ?? entry.text);
  }
  return files;
}
