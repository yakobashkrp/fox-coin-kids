import { expect, it } from "vitest";
import {
  coins,
  total,
  canAfford,
  hasRedundantCoins,
  paymentReady,
  coinStacks,
  changeFor,
  pay,
  debit,
  transfer,
  spend,
  payRepair,
  payDream,
  initialWallet,
  reward,
} from "./index";
it("мечта списывает точную цену, весь остаток возвращается в кошелёк", () => {
  expect(payDream("junior", coins(1), coins(5), 6)).toBeNull();
  expect(payDream("junior", coins(2), coins(7), 6)).toEqual({
    wallet: coins(3),
    piggyBank: coins(),
  });
  expect(payDream("junior", coins(), coins(10), 6)?.wallet).toEqual(coins(4));
  expect(payDream("senior", coins(2), coins(23), 15)).toEqual({
    wallet: coins(3, 1, 1),
    piggyBank: coins(),
  });
  expect(payDream("senior", coins(1), coins(0, 0, 3), 15)).toEqual({
    wallet: coins(1),
    piggyBank: coins(),
  });
});
it("цена набрана точно у младших, с возможной сдачей у старших", () => {
  expect(paymentReady("junior", coins(3), 2)).toBe(false);
  expect(paymentReady("junior", coins(2), 2)).toBe(true);
  expect(paymentReady("junior", coins(0, 1), 2)).toBe(false);
  expect(paymentReady("junior", coins(0, 0, 1), 5)).toBe(false);
  expect(paymentReady("senior", coins(0, 1), 3)).toBe(false);
  expect(paymentReady("senior", coins(0, 0, 1), 3)).toBe(true);
});
it.each([
  [4, coins(0, 3, 2), false],
  [4, coins(0, 0, 1), true],
  [4, coins(0, 1, 1), false],
  [4, coins(0, 2), true],
  [4, coins(1, 2), false],
  [6, coins(0, 1, 1), true],
  [6, coins(1, 1, 1), false],
] as const)("senior, цена %i, прилавок %o, оплата %s", (price, paid, ready) => {
  expect(paymentReady("senior", paid, price)).toBe(ready);
  if (ready) {
    expect(total(pay("senior", paid, paid, price).change)).toBe(
      total(paid) - price,
    );
  } else {
    expect(() => pay("senior", paid, paid, price)).toThrow(RangeError);
  }
});
it("на пустом прилавке нет лишних монет", () => {
  expect(hasRedundantCoins(coins(), 4)).toBe(false);
  expect(paymentReady("senior", coins(), 4)).toBe(false);
});
it("стопки сохраняют все номиналы даже в большом кошельке", () => {
  expect(coinStacks(coins())).toEqual([]);
  expect(coinStacks(coins(2, 1)).map((s) => s.value)).toEqual([1, 1, 2]);
  expect(coinStacks(coins(100, 2, 1))).toEqual([
    { value: 1, count: 1 },
    { value: 1, count: 1 },
    { value: 1, count: 98 },
    { value: 2, count: 2 },
    { value: 5, count: 1 },
  ]);
});
it("старт и награды", () => {
  for (const mode of ["junior", "senior"] as const) {
    const values = [
      total(initialWallet(mode)),
      ...(["harvest", "tidy", "kitchen"] as const).map((task) =>
        total(reward(mode, task)),
      ),
    ];
    expect(values).toEqual(mode === "junior" ? [2, 2, 2, 3] : [4, 3, 4, 5]);
  }
  expect(reward("senior", "tidy")).toEqual(coins(0, 2));
});
it("сумма и конкретные номиналы", () => {
  const w = coins(1, 2, 1);
  expect(canAfford(w, 10)).toBe(true);
  expect(canAfford(w, 11)).toBe(false);
  expect(debit(w, coins(1, 1))).toEqual(coins(0, 1, 1));
  expect(() => debit(w, coins(2))).toThrow();
  expect(total(w)).toBe(10);
});
it("минимум монет сверяется с независимым расчётом", () => {
  const best = [0];
  for (let n = 0; n <= 200; n++) {
    if (n)
      best[n] =
        1 +
        Math.min(...[1, 2, 5].filter((d) => d <= n).map((d) => best[n - d]));
    const c = changeFor(n);
    expect(total(c)).toBe(n);
    expect(c[1] + c[2] + c[5]).toBe(best[n]);
  }
});
it("оплата и сдача", () => {
  const five = coins(0, 0, 1);
  expect(pay("senior", five, five, 2)).toEqual({
    wallet: coins(1, 1),
    change: coins(1, 1),
  });
  expect(pay("junior", coins(3), coins(2), 2).wallet).toEqual(coins(1));
  expect(() => pay("junior", coins(2), coins(2), 1)).toThrow();
  expect(() => pay("junior", five, five, 5)).toThrow();
  expect(() => pay("senior", five, coins(), 1)).toThrow();
  expect(() => pay("senior", five, coins(2), 2)).toThrow();
});
it("копилка сохраняет номиналы", () => {
  const two = coins(0, 1);
  const saved = transfer("senior", two, coins(), two, "deposit");
  expect(
    transfer("senior", saved.wallet, saved.piggyBank, two, "withdraw"),
  ).toEqual({ wallet: two, piggyBank: coins() });
  expect(() =>
    transfer("junior", coins(), coins(1), coins(1), "withdraw"),
  ).toThrow();
  expect(() => transfer("junior", two, coins(), two, "deposit")).toThrow();
  expect(() => transfer("senior", coins(), coins(), two, "withdraw")).toThrow();
  expect(() => transfer("senior", coins(), coins(), two, "deposit")).toThrow();
});
it.each([-1, NaN, Infinity, 0.5, 2 ** 53])("отклоняет %s", (n) => {
  expect(() => debit(coins(3), coins(n))).toThrow();
  expect(() => changeFor(n)).toThrow();
});
it("автоматическая оплата сохраняет остаток при любом составе монет", () => {
  expect(spend("junior", coins(8), 6)).toEqual(coins(2));
  expect(spend("senior", coins(0, 0, 4), 18)).toEqual(coins(0, 1));
  for (let a = 0; a <= 3; a++)
    for (let b = 0; b <= 4; b++)
      for (let c = 0; c <= 4; c++)
        for (const price of [2, 3, 15, 18, 20]) {
          const rest = spend("senior", coins(a, b, c), price);
          const expected = a + b * 2 + c * 5 - price;
          expect(rest && total(rest)).toBe(expected < 0 ? null : expected);
        }
});
it("ремонт списывает только нужную сумму из доступного источника", () => {
  const five = coins(0, 0, 1);
  expect(payRepair(five, five, 3)).toEqual({
    wallet: coins(0, 1),
    piggyBank: five,
  });
  expect(payRepair(coins(1), five, 2)).toEqual({
    wallet: coins(1),
    piggyBank: coins(1, 1),
  });
  expect(payRepair(coins(0, 1), coins(0, 1), 3)).toEqual({
    wallet: coins(),
    piggyBank: coins(1),
  });
  expect(payRepair(coins(1), coins(1), 3)).toBeNull();
});
