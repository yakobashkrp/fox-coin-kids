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
  tab,
  child,
  idle,
  choose,
}: {
  tab: Tab;
  child: ChildProfile;
  idle: boolean;
  choose: (id: ItemId) => void;
}) {
  if (tab === "pets") {
    const next = Object.keys(avatars).find(id => id !== child.avatarId);
    return (
      <section className="shop-display extras pets">
        {Object.entries(avatars).map(([id, name]) => {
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
    const items = extras.filter(id => id.startsWith(tab));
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
  const target = shopItems.find(
    (id) => isFood(id) && canAfford(child.wallet, priceFor(id, child.ageMode)),
  );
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
              .map((id) => {
                const owned = !isFood(id) && child.ownedItems.includes(id);
                return (
                  <button
                    key={id}
                    aria-label={
                      itemNames[id] + (owned ? ", уже в комнате" : "")
                    }
                    disabled={owned}
                    onClick={() => choose(id)}
                  >
                    <span
                      className={`product ${idle && id === target ? "pulse" : ""}`}
                    >
                      <ItemIcon id={id} />
                    </span>
                    {owned ? (
                      <span className="owned">
                        <Checkmark />
                      </span>
                    ) : (
                      <Price price={priceFor(id, child.ageMode)} />
                    )}
                  </button>
                );
              })}
          </div>
        </section>
      ))}
    </div>
  );
}
