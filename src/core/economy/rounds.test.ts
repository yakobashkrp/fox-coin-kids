import { expect, it } from "vitest";
import { coins, reward, total } from "./index";
import {
  bestDeal,
  cashierRounds,
  registerRounds,
  checkCoins,
  dealRounds,
  exchangeRounds,
} from "./rounds";

it.each([false, true])("Касса и Сдача — senior=%s", senior => {
  registerRounds(senior).forEach(({ paid, price, exact }, i) => {
    expect(total(paid)).toBe(senior ? [10,10,5][i] : 0);
    const target = (senior ? [4,6,2] : [6,8,3])[i];
    expect(checkCoins(paid, coins(target), price, exact)).toEqual({
      sum: target, difference: 0, correct: true,
    });
    expect(checkCoins(paid, coins(target-1), price, exact).correct).toBe(false);
    expect(checkCoins(paid, coins(target+1), price, exact).correct).toBe(false);
  });
});

it("награды доступны только старшим", () => {
  expect(reward("junior", "cashier")).toEqual(coins());
  expect(reward("senior", "cashier")).toEqual(coins(1, 2));
  expect(reward("senior", "exchange")).toEqual(coins(0, 2));
  expect(reward("senior", "deal")).toEqual(coins(0, 2));
});

it.each([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])(
  "вариант %i допускает ошибки и разные способы набора",
  (variant) => {
    const register = cashierRounds(variant);
    expect(register.map((r) => total(r.paid))).toEqual([5, 7, 10]);
    register.forEach(({ paid, price }, i) => {
      const change = (variant % 2 ? [3, 4, 6] : [2, 3, 7])[i];
      expect(checkCoins(paid, coins(change), price).correct).toBe(true);
      expect(checkCoins(paid, coins(change + 1), price).correct).toBe(false);
      expect(checkCoins(paid, coins(), price).correct).toBe(false);
    });
    const scales = exchangeRounds(variant);
    expect(scales.map(total)).toEqual([5, 6, 7 + (variant % 2)]);
    for (const target of scales) {
      const n = total(target);
      expect(checkCoins(target, target).correct).toBe(false);
      expect(checkCoins(target, coins(n % 2, Math.floor(n / 2))).correct).toBe(
        true,
      );
      expect(checkCoins(target, coins(n - 1)).difference).toBe(-1);
      expect(checkCoins(target, coins(n + 1)).difference).toBe(1);
    }
    const rows = dealRounds(variant);
    expect(rows.map((r) => r.length)).toEqual([2, 3, 2]);
    rows.forEach((row, i) => {
      expect(row[bestDeal(row)]).toEqual(
        [[2], [3], variant % 2 ? [2, 4] : [4]][i],
      );
    });
  },
);
