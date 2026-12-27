import { useDeferSleep } from "../../core/store/session";
import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Icon } from "../../components/ui/Icon";
import { BalanceGame, BalanceArt, CardBack, MemoryGame, PackingGame, BasketArt } from "./LearningGames";
import { audio } from "../../core/audio";
import { playSfx } from "../../core/audio/sfx";
import { useGame } from "../../core/store";
import { isAdvanced, reward, taskAvailable, total } from "../../core/economy";
import { Star } from "../../components/ui/ItemIcon";
import { CashierGame, CoinExchangeGame, BestDealGame, RegisterGame } from "./FinanceGames";
import { LettersGame, LetterBlocks } from "./LettersGame";
import { Register, Scales } from "./FinanceArt";
import { HarvestGame, TidyGame, KitchenGame } from "./Games";
import { Bin, Pie, Pizza } from "./Art";
import { Fir } from "../../components/ui/Fir";
import { TreeGame } from "./TreeGame";
import { ToddlerGame } from "./ToddlerGames";
import { Colors, Counting, Shapes, LessonIcon } from "./Discovery";
import "./style.css";
import { CleanGame, CleaningIcon } from "./CleanGame";
import { Animals, Logic, Sizes } from "./NewLessons";
import { WorldIcon } from "./WorldIcon";

const games = {
  register: { label: "Касса и Сдача", Game: RegisterGame, image: <Register stall /> },
  letters: { label: "Буквы и слова", Game: LettersGame, image: <LetterBlocks /> },
  clean: { label: "Чистюля", Game: CleanGame, image: <CleaningIcon kind="Губка" /> },
  animals: { label: "Живой мир", Game: Animals, image: <WorldIcon name="Котик" /> },
  logic: { label: "Логика и размеры", Game: Logic, image: <Sizes item="bear" placed={3} /> },
  harvest: {
    label: "Собери урожай",
    Game: HarvestGame,
    image: <Icon id="Дела" />,
  },
  tidy: {
    label: "Порядок в комнате",
    Game: TidyGame,
    image: <Bin kind="ball" contents={["ball", "bear"]} />,
  },
  kitchen: {
    label: "Помоги на кухне",
    Game: KitchenGame,
    image: <Pie step={3} />,
  },
  tree: { label: "Наряди ёлку", Game: TreeGame, image: <Fir decorations={["red", "blue", "lights", "bow", "star"]} /> },
  cashier: { label: "Я — кассир!", Game: CashierGame, image: <Register /> },
  exchange: {
    label: "Размен монет",
    Game: CoinExchangeGame,
    image: <Scales />,
  },
  deal: {
    label: "Выгодная покупка",
    Game: BestDealGame,
    image: <Icon id="Магазин" />,
  },
  colors: { label: "Цвета", Game: Colors, image: <LessonIcon game="colors" /> },
  counting: { label: "Весёлый счёт", Game: Counting, image: <LessonIcon game="counting" /> },
  shapes: { label: "Фигуры и Сортер", Game: Shapes, image: <LessonIcon game="shapes" /> },
  balance: { label: "Весы", Game: BalanceGame, image: <BalanceArt /> },
  memory: { label: "Кладовая памяти", Game: MemoryGame, image: <CardBack /> },
  packing: { label: "Нужно или Хочу?", Game: PackingGame, image: <BasketArt /> },
};
type Task = keyof typeof games;
const groups = {
  Дела: ["harvest", "tidy", "kitchen", "tree", "clean", "register"],
  Учимся: ["balance", "memory", "packing", "colors", "counting", "shapes", "animals", "logic", "letters"],
  Монетки: ["cashier", "exchange", "deal"],
} as const satisfies Record<string, readonly Task[]>;
type Group = keyof typeof groups;

export function Workshop({ home, idle }: { home: () => void; idle: boolean }) {
  const child = useGame((s) => s.profiles[s.active]);
  const [group, setGroup] = useState<Group>("Дела");
  const [task, select] = useState<Task | null>(null);
  const [won, celebrate] = useState(false);
  useDeferSleep(won);
  const locked = useRef(false);
  const wallet = useRef<HTMLDivElement>(null);
  const landing = useRef({ x: 0, y: 0 });
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const senior = child.ageMode === "senior";
  const toddler = child.ageMode === "toddler";
  const tabs = (Object.keys(groups) as Group[]).filter(name => name !== "Монетки" || senior || toddler);
  const current = tabs.includes(group) ? group : "Учимся";
  const available: readonly Task[] = groups[current].filter(key => taskAvailable(child.ageMode, key));
  const Game = task && available.includes(task) && games[task].Game;
  function win() {
    if (!task || locked.current) return;
    locked.current = true;
    const rect = wallet.current!.getBoundingClientRect();
    landing.current = {
      x: rect.x + rect.width / 2 - window.innerWidth / 2,
      y: rect.y + rect.height / 2 - window.innerHeight / 2,
    };
    celebrate(true);
    useGame.getState().finish(task);
    playSfx("victory");
    if (task === "clean") audio.speak("clean_won");
    else if (toddler) audio.speak("toddler_won");
    else if (task === "tree") audio.speak("tree_won");
    else if (isAdvanced(task) || task === "register") audio.enqueue({ key: "chore_done" });
    else audio.speak("chore_done");
    timer.current = window.setTimeout(() => {
      select(null);
      celebrate(false);
      locked.current = false;
    }, 1500);
  }
  return (
    <main
      className="workshop relative h-dvh overflow-hidden select-none touch-none"
      data-game={task ?? "menu"}
    >
      <header>
        <button
          aria-label="Домой"
          onClick={home}
          disabled={won}
          className="home"
        >
          <svg viewBox="0 0 80 80" aria-hidden>
            <path
              fill="#fff8da"
              d="M8 38L40 10 72 38H62V65H47V46H33V65H18V38Z"
            />
          </svg>
        </button>
        {!Game && <div className="workshop-tabs" role="tablist" aria-label="Мастерская">
          {tabs.map(name => (
            <button key={name} role="tab" aria-label={name} aria-selected={current === name}
              aria-controls="workshop-games" id={`tab-${name}`} className="focus:outline-none"
              onClick={() => {
                setGroup(name);
                playSfx("tap");
                audio.speak(name === "Учимся" ? "toddler_learn" : "toddler_chores");
              }}>
              <Icon id={name === "Дела" ? "Дела" : name === "Монетки" ? "coin" : "Альбом"} />
            </button>
          ))}
        </div>}
        <div className="pill" aria-label="Кошелёк">
          <div ref={wallet}>
            <Icon id="coin" />
          </div>
          {total(child.wallet)}
        </div>
      </header>
      {Game && toddler && task ? (
        <ToddlerGame key={child.id + task} task={task} idle={idle} win={win} />
      ) : Game ? (
        <Game key={child.id + child.ageMode} senior={senior} idle={idle} win={win} />
      ) : (
        <section className="choices" data-senior={senior} role="tabpanel"
          id="workshop-games" aria-labelledby={`tab-${current}`}>
          <div className="cards" data-count={available.length}>
            {available.map((key) => (
              <motion.button
                key={key}
                className={`tile focus:outline-none ${idle && key === available[0] ? "pulse" : ""}`}
                whileTap={{ scale: 0.95 }}
                aria-label={toddler && key === "kitchen" ? "Пицца" : games[key].label}
                onClick={() => {
                  select(key);
                  playSfx("tap");
                  if (key === "letters" || key === "register") return;
                  if (key === "clean" || key === "animals" || key === "logic") return;
                  if (key === "colors" || key === "counting" || key === "shapes") return;
                  if (toddler) {
                    if (key === "harvest" || key === "tidy" || key === "kitchen" || key === "tree" || key === "memory")
                      audio.speak(`toddler_${key}`);
                    return;
                  }
                  if (key === "tree" && senior) audio.speak("tree_budget");
                  else if (key === "balance" && senior) audio.speak("balance_sum");
                  else if (key === "memory" && senior) audio.speak("memory_sum");
                  else if (key === "packing" && senior) audio.speak("packing_rain");
                  else if (key !== "kitchen")
                    audio.speak(isAdvanced(key) ? `chore_start_${key}` : `${key}_intro`);
                }}
              >
                {toddler && key === "kitchen"
                  ? <Pizza toppings={["tomato", "cheese", "mushroom"]} />
                  : games[key].image}
                {senior && isAdvanced(key) && (
                  <>
                    <svg
                      className="advanced-star"
                      viewBox="0 0 100 100"
                      aria-hidden
                    >
                      <Star />
                    </svg>
                    <span className="reward-tag">
                      <Icon id="coin" />
                      {total(reward(child.ageMode, key))}
                    </span>
                  </>
                )}
              </motion.button>
            ))}
          </div>
        </section>
      )}
      {won && task && (
        <div className="prize">
          {Array.from({ length: 18 }, (_, i) => (
            <motion.i
              key={i}
              style={{
                background: ["#ffd044", "#fe7779", "#4ad1bc", "#9f82fa"][i % 4],
              }}
              animate={{
                x: Math.cos(i * 2.4) * 39 + "vmin",
                y: Math.sin(i * 2.4) * 39 + "vmin",
                rotate: 260,
                opacity: [1, 1, 0],
              }}
              transition={{ duration: 0.95 }}
            />
          ))}
          {([1, 2, 5] as const)
            .flatMap((d) =>
              Array.from({ length: reward(child.ageMode, task)[d] }, () => d),
            )
            .map((d, i, all) => (
              <motion.div
                key={i}
                className="prize-coin"
                animate={{
                  x: [0, (i - (all.length - 1) / 2) * 92, landing.current.x],
                  y: [0, -40, landing.current.y],
                  scale: [0.3, 1.1, 0.45],
                  opacity: [1, 1, 0],
                }}
                transition={{
                  delay: i * 0.1,
                  duration: 1.15,
                  times: [0, 0.48, 1],
                }}
              >
                <Icon id="coin" />
                <strong>{d}</strong>
              </motion.div>
            ))}
        </div>
      )}
    </main>
  );
}
