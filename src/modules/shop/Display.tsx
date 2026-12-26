import { ItemIcon, Star } from "../../components/ui/ItemIcon";
import { Icon } from "../../components/ui/Icon";
import {
  isFood,
  isWant,
  itemNames,
  priceFor,
  shopItems,
  type ItemId,
} from "../../core/data/catalog";
import type { ChildProfile } from "../../core/data/types";
import { canAfford } from "../../core/economy";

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
  child,
  idle,
  choose,
}: {
  child: ChildProfile;
  idle: boolean;
  choose: (id: ItemId) => void;
}) {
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
