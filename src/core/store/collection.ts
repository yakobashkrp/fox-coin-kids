import { isExtra, type Extra } from "../data/catalog";
import type { ChildProfile } from "../data/types";
import { total } from "../economy";

export const stickers = [
  "sticker_coin", "sticker_three", "sticker_ten", "sticker_buy", "sticker_full",
  "sticker_save", "sticker_wear", "sticker_decor", "sticker_story", "sticker_dream",
] as const;
export type Sticker = typeof stickers[number];

export function collect(child: ChildProfile, fed = false): ChildProfile {
  const { stats, ownedItems, completedDreams } = child;
  const earned: Record<Sticker, boolean> = {
    sticker_coin: stats.choresCompleted > 0,
    sticker_three: stats.choresCompleted >= 3,
    sticker_ten: stats.choresCompleted >= 10,
    sticker_buy: stats.needsBought + stats.wantsBought > 0 || ownedItems.some(isExtra),
    sticker_full: fed && child.satiety === 3,
    sticker_save: stats.coinsSavedTotal > 0 || total(child.piggyBank) > 0,
    sticker_wear: ownedItems.some(id => id.startsWith("wear_")),
    sticker_decor: ownedItems.some(id => id.startsWith("decor_")),
    sticker_story: child.lastStory != null,
    sticker_dream: completedDreams.length > 0,
  };
  const unlocked = stickers.filter(id => earned[id] || child.stickers.includes(id));
  return { ...child, stickers: unlocked };
}

export function restoreCollection(child: ChildProfile): ChildProfile {
  const ownedItems = Array.isArray(child.ownedItems)
    ? child.ownedItems.filter(id => typeof id === "string") : [];
  let equipped: Extra[] = [];
  // В старых профилях списка нет. Пустой список означает, что всё сняли.
  const active = Array.isArray(child.equipped) ? child.equipped : ownedItems;
  for (const id of active) {
    if (isExtra(id) && ownedItems.includes(id)) equipped = equip(equipped, id);
  }
  return collect({
    ...child,
    ownedItems,
    completedDreams: Array.isArray(child.completedDreams) ? child.completedDreams : [],
    equipped,
    stickers: Array.isArray(child.stickers) ? child.stickers : [],
  });
}

function slot(id: Extra) {
  return id === "wear_cap" || id === "wear_crown" ? "head" : id;
}

export function equip(items: Extra[], id: Extra) {
  return [...items.filter(item => slot(item) !== slot(id)), id];
}

export function toggle(items: Extra[], id: Extra) {
  return items.includes(id) ? items.filter(item => item !== id) : equip(items, id);
}
