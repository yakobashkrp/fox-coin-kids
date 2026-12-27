import { useDeferSleep } from "../../core/store/session";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Mascot } from "../../components/mascot/Mascot";
import { Icon } from "../../components/ui/Icon";
import { audio } from "../../core/audio";
import { playSfx } from "../../core/audio/sfx";
import { extras, itemNames, priceFor, type ItemId } from "../../core/data/catalog";
import { ItemIcon } from "../../components/ui/ItemIcon";
import type { ShoppingList } from "../../core/economy/shopping";
import { canAfford, total } from "../../core/economy";
import { useGame } from "../../core/store";
import { Checkmark, Display, littleShelves, ShelfArrows, Tabs, type Tab } from "./Display";
import { Checkout } from "./Checkout";
import "./style.css";

export function Shop({ home, idle }: { home: () => void; idle: boolean }) {
  const child = useGame((s) => s.profiles[s.active]);
  const [item, select] = useState<ItemId | null>(null);
  const [page, setPage] = useState(0);
  const [regularTab, setTab] = useState<Tab>("food");
  const [bought, celebrate] = useState(false);
  const [completed, showCompleted] = useState<ShoppingList | null>(null);
  const toddler = child.ageMode === "toddler";
  const [shelf, offset] = littleShelves[page];
  const tab = toddler ? shelf : regularTab;
  const list = completed ?? child.shoppingList;
  useEffect(() => {
    if (!toddler) audio.enqueue({ key: "list_intro" });
  }, [toddler]);
  useDeferSleep(bought);
  const timer = useRef(0);
  const wallet = useRef<HTMLDivElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const hasMoney = (id: ItemId) =>
    canAfford(child.wallet, priceFor(id, child.ageMode));
  const hintHome = idle && tab !== "pets" && (item || tab === "food"
    ? !hasMoney("food_apple")
    : !extras.some(id => id.startsWith(tab) && (child.ownedItems.includes(id) || hasMoney(id))));

  function choose(id: ItemId | null) {
    playSfx("tap");
    if (id && !hasMoney(id)) audio.speak("shop_not_enough");
    else audio.stop();
    select(id);
  }

  function purchased(finished: boolean) {
    if (finished) showCompleted(child.shoppingList);
    celebrate(true);
    timer.current = window.setTimeout(() => {
      select(null);
      showCompleted(null);
      celebrate(false);
    }, finished ? 1400 : 600);
  }

  return (
    <main
      className="shop relative h-dvh overflow-hidden select-none"
      data-toddler={toddler}
      data-checkout={!!item}
    >
      <header>
        <button
          className="home"
          aria-label="Домой"
          disabled={bought}
          onClick={home}
        >
          <svg
            viewBox="0 0 80 80"
            aria-hidden
            className={hintHome ? "pulse" : ""}
          >
            <path
              fill="#fff8da"
              d="M8 38L40 10 72 38H62V65H47V46H33V65H18V38Z"
            />
          </svg>
        </button>
        {item && (
          <button
            className="home shop-back"
            aria-label="К витрине"
            disabled={bought}
            onClick={() => choose(null)}
          >
            <svg
              viewBox="0 0 80 80"
              aria-hidden
              className={idle && !hintHome && !hasMoney(item) ? "pulse" : ""}
            >
              <path
                d="M36 17 13 40 36 63M16 40H65"
                stroke="#fff8da"
                fill="none"
                strokeWidth="11"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
        {!toddler && (!item || completed) && (
          <div className="shopping-list" aria-label="Список от зверька" data-complete={!!completed}>
            {list.items.map(id => (
              <span key={id} aria-label={itemNames[id] + (completed || list.checked.includes(id) ? " куплено" : " в списке")}>
                <ItemIcon id={id} />
                {(completed || list.checked.includes(id)) && <i><Checkmark /></i>}
              </span>
            ))}
            {completed && <b>+2</b>}
          </div>
        )}
        {!item && (toddler ? <ShelfArrows page={page} setPage={setPage} /> : <Tabs tab={tab} setTab={setTab} />)}
        <motion.div
          className="shop-tim"
          animate={{ y: bought ? [0, -12, 0] : 0 }}
        >
          <Mascot
            avatarId={child.avatarId}
            equipped={child.equipped}
            mood={!child.satiety ? "hungry" : bought ? "happy" : "neutral"}
          />
        </motion.div>
        <div
          className="pill shop-satiety"
          role="img"
          aria-label={`Сытость ${child.satiety} из 3`}
        >
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={n > child.satiety ? "opacity-25 grayscale" : ""}
            >
              <Icon id="apple" />
            </div>
          ))}
        </div>
        <div ref={wallet} className="pill shop-wallet" aria-label="Кошелёк">
          <div>
            <Icon id="coin" />
          </div>
          {total(child.wallet)}
        </div>
      </header>
      {item ? (
        <Checkout id={item} idle={idle} wallet={wallet} purchased={purchased} />
      ) : (
        <Display offset={toddler ? offset : undefined} tab={tab} child={child} idle={idle} choose={choose} />
      )}
    </main>
  );
}
