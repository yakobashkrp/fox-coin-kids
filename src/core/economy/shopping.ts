import { isFood, shopItems, type ItemId } from "../data/catalog";
import type { AgeMode, ChildProfile } from "../data/types";
import { coins, credit } from "./";

export type ShoppingList = { items: ItemId[]; checked: ItemId[] };
// Зонтик можно получить и в истории.
const assortment: readonly ItemId[] = shopItems.filter(id => id !== "need_umbrella");
const count = (mode: AgeMode) => ({ toddler: 0, junior: 2, senior: 3 })[mode];

export function newList(mode: AgeMode, owned: string[], after?: ItemId): ShoppingList {
  const start = after ? assortment.indexOf(after) + 1 : 0;
  const available = [...assortment.slice(start), ...assortment.slice(0, start)]
    .filter(id => isFood(id) || !owned.includes(id));
  return { items: available.slice(0, count(mode)), checked: [] };
}

export function restoreList(child: ChildProfile): ShoppingList {
  const list = child.shoppingList;
  if (Array.isArray(list?.items) && Array.isArray(list.checked) &&
      list.items.length === count(child.ageMode) && new Set(list.items).size === list.items.length &&
      list.checked.length < list.items.length && new Set(list.checked).size === list.checked.length &&
      list.checked.every(id => list.items.includes(id)) &&
      list.items.every(id => assortment.includes(id) &&
        (isFood(id) || child.ownedItems.includes(id) === list.checked.includes(id)))) return list;
  return newList(child.ageMode, child.ownedItems);
}

export function completesList({ items, checked }: ShoppingList, id: ItemId) {
  return items.includes(id) && !checked.includes(id) && checked.length + 1 === items.length;
}

export function checkPurchase(child: ChildProfile, id: ItemId, owned: string[], wallet: ChildProfile["wallet"]) {
  const { items, checked } = child.shoppingList;
  if (!items.includes(id) || checked.includes(id)) return { wallet };
  if (completesList(child.shoppingList, id))
    return { wallet: credit(wallet, coins(2)), shoppingList: newList(child.ageMode, owned, items[0]) };
  return { wallet, shoppingList: { items, checked: [...checked, id] } };
}
