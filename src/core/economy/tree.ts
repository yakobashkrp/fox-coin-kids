export const prices = { red: 1, blue: 2, bow: 2, lights: 3, star: 4 } as const;
export type Ornament = keyof typeof prices;
export const budget = 10;
export const branches = 3;

export function remaining(items: readonly Ornament[]) {
  return items.reduce<number>((left, item) => left - prices[item], budget);
}

// На пустые ветки оставляем хотя бы по шарику, на макушку — звезду.
export function canPlace(items: readonly Ornament[], choice: Ornament) {
  const open = branches - items.length;
  if (open === 0) return choice === "star" && remaining(items) >= prices.star;
  return open > 0 && choice !== "star" &&
    remaining(items) >= prices[choice] + (open - 1) * prices.red + prices.star;
}
