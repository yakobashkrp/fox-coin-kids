import { avatars, Mascot } from "../../components/mascot/Mascot";
import { ItemIcon, Star } from "../../components/ui/ItemIcon";
import { Icon } from "../../components/ui/Icon";
import {
  extras,
  isFood,
  isWant,
  itemNames,
  priceFor,
  shopItems,
  type ItemId,
} from "../../core/data/catalog";
import type { ChildProfile } from "../../core/data/types";
import { canAfford } from "../../core/economy";
import { useGame } from "../../core/store";
import { audio } from "../../core/audio";
import { playSfx } from "../../core/audio/sfx";

const tabs = [
  ["food", "Еда", "food_apple", "shop_welcome"],
  ["wear", "Одежда", "wear_cap", "shop_wear"],
  ["pets", "Зверята", null, "shop_pets"],
  ["decor", "Комната", "decor_lamp", "shop_decor"],
] as const;
export type Tab = typeof tabs[number][0];

// Витрины малыша листаются по кругу. Все категории остаются доступны.
const shelfSize = 3;
export const littleShelves = tabs.flatMap(([tab]) => {
  const count = tab === "food" ? shopItems.length : tab === "pets"
    ? Object.keys(avatars).length : extras.filter(id => id.startsWith(tab)).length;
  return Array.from({ length: Math.ceil(count / shelfSize) }, (_, page) =>
    [tab, page * shelfSize] as const);
});

export function ShelfArrows({ page, setPage }: { page: number; setPage: (page: number) => void }) {
  return <nav className="shop-tabs">
    {[-1, 1].map(direction => (
      <button key={direction} aria-label={direction === 1 ? "Следующая полка" : "Предыдущая полка"}
        onClick={() => {
          playSfx("tap");
          const next = (page + direction + littleShelves.length) % littleShelves.length;
          setPage(next);
          const [tab] = littleShelves[next];
          audio.speak(tab === "food" ? "toddler_shop" : `shop_${tab}`);
        }}>
        <svg viewBox="0 0 80 80" aria-hidden>
          <path d={direction === 1 ? "M29 14L55 40 29 66" : "M51 14L25 40 51 66"}
            fill="none" stroke="#138676" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
    ))}
  </nav>;
}

export function Tabs({ tab, setTab }: { tab: Tab; setTab: (tab: Tab) => void }) {
  return (
    <nav className="shop-tabs">
      {tabs.map(([key, name, icon, cue]) => (
        <button key={key} aria-label={name} aria-pressed={key === tab}
          onClick={() => {
            playSfx("tap");
            setTab(key);
            audio.speak(cue);
          }}>
          {icon ? <ItemIcon id={icon} /> : <Mascot avatarId="🦊" mood="happy" />}
        </button>
      ))}
    </nav>
  );
}

export function Checkmark() {
  return (
    <svg viewBox="0 0 80 80" aria-hidden>
      <path
        d="M17 40 34 57 64 24"
        stroke="white"
        strokeWidth="12"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Price({ price, paid }: { price: number; paid?: number }) {
  return (
    <span
      className="price-tag"
      data-two-rows={price > 4}
      aria-label={`Цена ${price}`}
    >
      {price}
      <span className="price-dots">
        {Array.from({ length: price }, (_, i) => (
          <span
            key={i}
            className={paid !== undefined && i >= paid ? "unpaid" : ""}
          >
            <Icon id="coin" />
          </span>
        ))}
      </span>
    </span>
  );
}

export function Display({
  offset,
  tab,
  child,
  idle,
  choose,
}: {
  offset?: number;
  tab: Tab;
  child: ChildProfile;
  idle: boolean;
  choose: (id: ItemId) => void;
}) {
  const visible = <T,>(items: T[]) => offset === undefined ? items : items.slice(offset, offset + shelfSize);
  if (tab === "pets") {
    const pets = visible(Object.entries(avatars));
    const next = pets.find(([id]) => id !== child.avatarId)?.[0];
    return (
      <section className="shop-display extras pets">
        {pets.map(([id, name]) => {
          const active = child.avatarId === id;
          return (
            <button key={id} aria-label={name} aria-pressed={active}
              onClick={() => {
                if (active) return;
                useGame.getState().setAvatar(id);
                audio.speak("hello");
              }}>
              <span className={idle && id === next ? "product pulse" : "product"}>
                <Mascot avatarId={id} equipped={child.equipped} mood={active ? "happy" : "neutral"} />
              </span>
              <span className="switch-item"><span>{active && <Checkmark />}</span></span>
            </button>
          );
        })}
      </section>
    );
  }
  if (tab !== "food") {
    const items = visible(extras.filter(id => id.startsWith(tab)));
    const wear = tab === "wear";
    const target = items.find(id => child.ownedItems.includes(id) ||
      canAfford(child.wallet, priceFor(id, child.ageMode)));
    return (
      <section className="shop-display extras">
        {items.map(id => {
          const owned = child.ownedItems.includes(id);
          const active = child.equipped.includes(id);
          const action = wear ? (active ? "Снять" : "Надеть") : (active ? "Убрать" : "Поставить");
          return (
            <button key={id} aria-pressed={owned ? active : undefined}
              aria-label={owned ? itemNames[id] + ", " + action.toLowerCase() : itemNames[id]}
              onClick={() => {
                if (!owned) return choose(id);
                playSfx("tap");
                useGame.getState().toggleItem(id);
                audio.speak(active ? "put_away" : wear ? "dressed" : "placed");
              }}>
              <span className={idle && id === target ? "product pulse" : "product"}>
                <ItemIcon id={id} />
              </span>
              {owned ? (
                <span className="switch-item">
                  <span>{active && <Checkmark />}</span>
                </span>
              ) : <Price price={priceFor(id, child.ageMode)} />}
            </button>
          );
        })}
      </section>
    );
  }
  const items = visible(shopItems);
  const target = items.find(id => (isFood(id) || !child.ownedItems.includes(id)) &&
    canAfford(child.wallet, priceFor(id, child.ageMode)));
  function product(id: ItemId) {
    const owned = !isFood(id) && child.ownedItems.includes(id);
    return (
      <button key={id} aria-label={itemNames[id] + (owned ? ", уже в комнате" : "")}
        disabled={owned} onClick={() => choose(id)}>
        <span className={idle && id === target ? "product pulse" : "product"}>
          <ItemIcon id={id} />
        </span>
        {owned ? <span className="owned"><Checkmark /></span>
          : <Price price={priceFor(id, child.ageMode)} />}
      </button>
    );
  }
  if (offset !== undefined) return <section className="shop-display extras">{items.map(product)}</section>;
  return (
    <div className="shop-display">
      {[false, true].map((want) => (
        <section
          key={String(want)}
          className={want ? "shelf wants" : "shelf needs"}
          aria-label={want ? "Хочу" : "Надо"}
        >
          <div className="awning">
            <svg viewBox="0 0 100 100" aria-hidden>
              {want ? (
                <Star />
              ) : (
                <>
                  <path
                    d="M50 89C32 74 7 57 7 34C7 9 38 4 50 24C62 4 93 9 93 34C93 57 68 74 50 89"
                    fill="#f45354"
                  />
                  <path
                    d="M20 34Q20 24 30 23"
                    stroke="#ffbbb0"
                    strokeWidth="7"
                    strokeLinecap="round"
                    fill="none"
                  />
                </>
              )}
            </svg>
          </div>
          <div className="goods">
            {shopItems
              .filter((id) => isWant(id) === want)
              .map(product)}
          </div>
        </section>
      ))}
    </div>
  );
}
