import type { WalletCoins } from "../data/types";
import { changeFor, total } from "./index";

export function registerRounds(senior: boolean) {
  return [6, senior ? 4 : 8, 3].map((price, index) => ({
    price,
    paid: senior ? changeFor(index === 2 ? 5 : 10) : changeFor(0),
    exact: !senior,
  }));
}

export function registerHint(paid: WalletCoins, selected: WalletCoins, price: number, exact: boolean) {
  const { sum, difference } = checkCoins(paid, selected, price, exact);
  const status = difference < 0 ? "short" : difference > 0 ? "over" : "exact";
  const denominations = [1, 2, 5] as const;
  const available = denominations.filter(value => selected[value]);
  const remove = difference > 0
    ? available.find(value => value >= difference) ?? available.at(-1)
    : undefined;
  return { status, target: sum - difference, remove };
}

export function cashierRounds(variant: number) {
  return [5, 7, 10].map((amount, i) => ({
    paid: changeFor(amount),
    price: (variant % 2 ? [2, 3, 4] : [3, 4, 3])[i],
  }));
}

export function exchangeRounds(variant: number) {
  return [5, 6, 7 + (variant % 2)].map(changeFor);
}

export function checkCoins(
  paid: WalletCoins,
  answer: WalletCoins,
  price?: number,
  exact = false,
) {
  const target = exact && price !== undefined ? price : total(paid) - (price ?? 0);
  const sum = total(answer);
  return {
    sum,
    difference: sum - target,
    correct: sum === target && (price !== undefined || answer[5] === 0),
  };
}

export function dealRounds(variant: number) {
  const offers = [
    [[3], [2]],
    [[4], [5], [3]],
    [[variant % 2 ? 7 : 4], [2, 4]],
  ];
  return offers.map((row, i) => {
    const offset = Math.floor(variant / (i === 2 ? 2 : 1)) % row.length;
    return row.slice(offset).concat(row.slice(0, offset));
  });
}

export function offerTotal(prices: number[]) {
  return prices.reduce((sum, price) => sum + price, 0);
}

export function bestDeal(offers: number[][]) {
  const totals = offers.map(offerTotal);
  return totals.indexOf(Math.min(...totals));
}
