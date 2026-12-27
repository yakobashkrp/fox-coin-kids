import { priceFor, type ItemId } from "../data/catalog";
import { coins, total } from "./";
import type { AgeMode, WalletCoins } from "../data/types";

export function balanceRound(mode: AgeMode, round: number, variant: number) {
  if (mode === "toddler") {
    const more = 3 + round % 2;
    const [left, right] = (variant + round) % 2 ? [1, more] : [more, 1];
    return { left, right, options: [left, right], missing: 0 };
  }
  const senior = mode === "senior";
  const missing = 1 + (round + variant) % 3 + (senior ? 1 : 0);
  const left = senior ? 6 + (variant + round) % 4 : Math.min(5, missing + 1 + round % 2);
  return { left, right: left - missing, missing, options: senior ? [2, 3, 4] : [1, 2, 3] };
}

export type Card =
  | { kind: "picture" | "price"; id: ItemId }
  | { kind: "money"; money: WalletCoins };

export function memoryCards(mode: AgeMode): Card[] {
  if (mode !== "senior") return (["food_apple", "want_car", "want_ball"] as const)
    .slice(0, mode === "toddler" ? 2 : 3)
    .flatMap(id => Array<Card>(2).fill({ kind: "picture", id }));
  const pairs: [ItemId, WalletCoins][] = [
    ["food_apple", coins(2)], ["food_soup", coins(1, 1)],
    ["need_umbrella", coins(0, 2)], ["food_pie", coins(1, 2)],
  ];
  return pairs.flatMap<Card>(([id, money]) => [{ kind: "price", id }, { kind: "money", money }]);
}

export function matches(a: Card, b: Card): boolean {
  if (a.kind === "picture") return b.kind === "picture" && a.id === b.id;
  if (a.kind === "money") return b.kind === "price" && total(a.money) === priceFor(b.id, "senior");
  return b.kind === "money" && priceFor(a.id, "senior") === total(b.money);
}

export const packing = {
  winter: ["wear_scarf", "want_car", "want_ball", "food_apple"],
  rain: ["wear_glasses", "need_umbrella", "food_apple", "want_car", "food_pie", "want_ball"],
} as const;
export type Supply = (typeof packing)[keyof typeof packing][number];
export function needed(id: Supply) {
  return id === "wear_scarf" || id === "need_umbrella" || id === "food_apple" || id === "food_pie";
}
export function explanation(id: Supply) {
  if (id === "wear_glasses") return "packing_sun";
  if (id === "need_umbrella") return "packing_cover";
  return needed(id) ? "packing_food" : "packing_fun";
}

export const everydayChoices = [
  { cue: "toddler_winter", answer: "wear_scarf", other: "want_ball" },
  { cue: "toddler_lunch", answer: "food_soup", other: "food_pie" },
  { cue: "toddler_rain", answer: "need_umbrella", other: "wear_glasses" },
] as const;

export function toddlerRound(task: "balance" | "cashier" | "exchange" | "deal", round: number, variant: number) {
  const { left, right } = balanceRound("toddler", round, variant);
  const answer = task === "balance" ? Math.max(left, right)
    : task === "exchange" && round === 1 ? 2 : 1;
  const options = task === "exchange" && round === 1 ? [1, 2] : [left, right];
  return { answer, options };
}
