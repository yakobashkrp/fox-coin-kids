import { isExtra, type Extra } from "../data/catalog";
import type { ChildProfile } from "../data/types";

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
    sticker_buy: stats.needsBought + stats.wantsBought > 0,
    sticker_full: fed && child.satiety === 3,
    sticker_save: stats.coinsSavedTotal > 0,
    sticker_wear: ownedItems.some(id => id.startsWith("wear_")),
    sticker_decor: ownedItems.some(id => id.startsWith("decor_")),
    sticker_story: child.lastStory != null,
    sticker_dream: completedDreams.length > 0,
  };
  const unlocked = stickers.filter(id => earned[id] || child.stickers.includes(id));
  return { ...child, stickers: unlocked };
}

export function restoreCollection(child: ChildProfile): ChildProfile {
  const ownedItems = child.ownedItems ?? [];
  return collect({
    ...child,
    ownedItems,
    completedDreams: child.completedDreams ?? [],
    equipped: Array.isArray(child.equipped)
      ? child.equipped.filter(id => isExtra(id) && ownedItems.includes(id)) : [],
    stickers: Array.isArray(child.stickers) ? child.stickers : [],
  });
}

export function toggle(items: Extra[], id: Extra) {
  if (items.includes(id)) return items.filter(item => item !== id);
  const hats = ["wear_cap", "wear_crown"];
  return [...items.filter(item => !hats.includes(id) || !hats.includes(item)), id];
}
