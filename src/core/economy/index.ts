import type { AgeMode, WalletCoins } from "../data/types";
export const coins = (ones = 0, twos = 0, fives = 0): WalletCoins => ({
  1: ones,
  2: twos,
  5: fives,
});
export const initialWallet = (mode: AgeMode) =>
  coins(2, mode === "senior" ? 1 : 0);
export type AdvancedTask = "cashier" | "exchange" | "deal";
export type Task = "harvest" | "tidy" | "kitchen" | "tree" | "balance" | "memory" | "packing" | "colors" | "counting" | "shapes" | "clean" | "animals" | "logic" | "register" | "letters" | AdvancedTask;
export function taskAvailable(mode: AgeMode, task: Task) {
  if (mode === "toddler") return task !== "register" && task !== "letters";
  return mode !== "junior" || !isAdvanced(task);
}
export function isAdvanced(task: Task): task is AdvancedTask {
  return task === "cashier" || task === "exchange" || task === "deal";
}
export function reward(mode: AgeMode, task: Task) {
  if (!taskAvailable(mode, task)) return coins();
  if (mode === "toddler") return coins(1);
  if (isAdvanced(task))
    return coins(task === "cashier" ? 1 : 0, 2);
  return mode !== "senior"
    ? coins(task === "kitchen" ? 3 : 2)
    : { register: coins(0, 2), letters: coins(0, 2),
        clean: coins(0, 2), animals: coins(0, 2), logic: coins(0, 2),
        colors: coins(0, 2), counting: coins(0, 2), shapes: coins(0, 2),
        balance: coins(0, 2), memory: coins(0, 2), packing: coins(0, 2),
        tree: coins(0, 2), harvest: coins(1, 1), tidy: coins(0, 2), kitchen: coins(0, 0, 1) }[
        task
      ];
}
function amount(n: number) {
  if (!Number.isSafeInteger(n) || n < 0)
    throw new RangeError("Недопустимое количество монет");
  return n;
}
export function total(w: WalletCoins) {
  return amount(amount(w[1]) + 2 * amount(w[2]) + 5 * amount(w[5]));
}
export function canAfford(w: WalletCoins, price: number) {
  return total(w) >= amount(price);
}
export function hasRedundantCoins(paid: WalletCoins, price: number) {
  // Если можно убрать любую монету, то можно убрать и самую маленькую.
  const change = total(paid) - amount(price);
  const smallest = ([1, 2, 5] as const).find((value) => paid[value] > 0);
  return smallest !== undefined && change >= smallest;
}
export function paymentReady(mode: AgeMode, paid: WalletCoins, price: number) {
  return mode !== "senior"
    ? total(paid) === amount(price) && paid[2] === 0 && paid[5] === 0
    : canAfford(paid, price) && !hasRedundantCoins(paid, price);
}

// На маленьком экране лишние монеты складываем стопками одного номинала.
// В каждой стопке доступна верхняя монета, ни один номинал не прячется.
export function coinStacks(w: WalletCoins, limit = 5) {
  total(w);
  const stacks = ([1, 2, 5] as const)
    .filter((value) => w[value] > 0)
    .map((value) => ({ value, count: w[value] }));
  while (stacks.length < limit) {
    const index = stacks.findIndex((s) => s.count > 1);
    if (index < 0) break;
    const stack = stacks[index];
    stack.count--;
    stacks.splice(index, 0, { value: stack.value, count: 1 });
  }
  return stacks;
}
function combine(w: WalletCoins, c: WalletCoins, sign: number) {
  total(w);
  total(c);
  const result = coins(
    w[1] + sign * c[1],
    w[2] + sign * c[2],
    w[5] + sign * c[5],
  );
  total(result);
  return result;
}
export const credit = (w: WalletCoins, c: WalletCoins) => combine(w, c, 1);
export const debit = (w: WalletCoins, c: WalletCoins) => combine(w, c, -1);
export function changeFor(value: number) {
  const rest = amount(value) % 5;
  return coins(rest % 2, Math.floor(rest / 2), Math.floor(value / 5));
}
export function coinsFor(mode: AgeMode, value: number) {
  return mode !== "senior" ? coins(amount(value)) : changeFor(value);
}

export function payDream(
  mode: AgeMode,
  wallet: WalletCoins,
  bank: WalletCoins,
  price: number,
) {
  if (!canAfford(bank, price)) return null;
  const change = coinsFor(mode, total(bank) - price);
  return { wallet: credit(wallet, change), piggyBank: coins() };
}
function checkMode(mode: AgeMode, c: WalletCoins) {
  if (mode !== "senior" && (c[2] !== 0 || c[5] !== 0))
    throw new RangeError("Только единички");
}
// Кнопки размена показывают варианты одной монеты, а не остатки по номиналам.
export function checkoutTray(mode: AgeMode, wallet: WalletCoins, paid: WalletCoins) {
  const left = amount(total(wallet) - total(paid));
  return coins(Number(left >= 1), Number(mode === "senior" && left >= 2),
    Number(mode === "senior" && left >= 5));
}

export function checkoutPayment(mode: AgeMode, wallet: WalletCoins, paid: WalletCoins, price: number) {
  // Сохраняем исходные номиналы, если размен не нужен.
  if (mode === "senior" && (paid[1] > wallet[1] || paid[2] > wallet[2] || paid[5] > wallet[5])) {
    const rest = spend(mode, wallet, total(paid));
    if (!rest) throw new RangeError("Недостаточно монет");
    wallet = credit(rest, paid);
  }
  return pay(mode, wallet, paid, price);
}

export function pay(
  mode: AgeMode,
  w: WalletCoins,
  paid: WalletCoins,
  price: number,
) {
  checkMode(mode, w);
  if (!paymentReady(mode, paid, price))
    throw new RangeError("Проверьте сумму и состав монет на прилавке");
  return settle(w, paid, price);
}
function settle(w: WalletCoins, paid: WalletCoins, price: number) {
  const change = changeFor(total(paid) - price);
  return { wallet: credit(debit(w, paid), change), change };
}
export function transfer(
  mode: AgeMode,
  w: WalletCoins,
  bank: WalletCoins,
  c: WalletCoins,
  direction: "deposit" | "withdraw",
) {
  checkMode(mode, w);
  checkMode(mode, bank);
  if (direction === "deposit")
    return { wallet: debit(w, c), piggyBank: credit(bank, c) };
  if (mode !== "senior") throw new RangeError("Возврат доступен старшим");
  return { wallet: credit(w, c), piggyBank: debit(bank, c) };
}

// Автоматическая оплата. Сначала берём подходящие номиналы, при
// необходимости размениваем одну крупную монету в том же месте.
export function spend(mode: AgeMode, funds: WalletCoins, price: number) {
  if (!canAfford(funds, price)) return null;
  checkMode(mode, funds);
  const paid = coins();
  let remaining = price;
  for (const value of [5, 2, 1] as const) {
    paid[value] = Math.min(funds[value], Math.floor(remaining / value));
    remaining -= paid[value] * value;
  }
  if (remaining) paid[funds[2] > paid[2] ? 2 : 5]++;
  return settle(funds, paid, price).wallet;
}

export function repairSource(
  wallet: WalletCoins,
  bank: WalletCoins,
  price: number,
) {
  if (canAfford(wallet, price)) return "wallet";
  if (canAfford(bank, price)) return "bank";
  return total(wallet) + total(bank) >= price ? "both" : "chores";
}

export function payRepair(
  wallet: WalletCoins,
  piggyBank: WalletCoins,
  price: number,
) {
  switch (repairSource(wallet, piggyBank, price)) {
    case "wallet":
      return { wallet: spend("senior", wallet, price)!, piggyBank };
    case "bank":
      return { wallet, piggyBank: spend("senior", piggyBank, price)! };
    case "both":
      return {
        wallet: coins(),
        piggyBank: spend("senior", piggyBank, price - total(wallet))!,
      };
    case "chores":
      return null;
  }
}
