import { expect, it } from "vitest";
import { coins } from "./";
import { balanceRound, explanation, matches, memoryCards, needed, packing } from "./learning";

it.each([false, true])("весы со старшим режимом %s дают три решаемых примера", senior => {
  for (let variant = 0; variant < 12; variant++) {
    const answers = new Set<number>();
    for (let i = 0; i < 3; i++) {
      const { left, right, options, missing } = balanceRound(senior ? "senior" : "junior", i, variant);
      expect(right).toBeGreaterThan(0);
      expect(left).toBeLessThanOrEqual(senior ? 9 : 5);
      expect(options.filter(n => n + right === left)).toEqual([missing]);
      answers.add(missing);
    }
    expect(answers.size).toBe(3);
  }
});

it.each([false, true])("каждая карта имеет одну пару, старшие %s", senior => {
  const cards = memoryCards(senior ? "senior" : "junior");
  expect(cards).toHaveLength(senior ? 8 : 6);
  cards.forEach((card, i) => {
    expect(cards.filter((other, j) => i !== j && matches(card, other))).toHaveLength(1);
  });
});

it("пирог стоит пять, а не четыре", () => {
  const pie = { kind: "price", id: "food_pie" } as const;
  expect(matches(pie, { kind: "money", money: coins(1, 2) })).toBe(true);
  expect(matches(pie, { kind: "money", money: coins(0, 2) })).toBe(false);
});

it("зимой берём шарф, в дождь — зонт, на пикник — еду", () => {
  expect(packing.winter.filter(needed)).toEqual(["wear_scarf", "food_apple"]);
  expect(packing.rain.filter(needed)).toEqual(["need_umbrella", "food_apple", "food_pie"]);
  expect(explanation("wear_glasses")).toBe("packing_sun");
  expect(explanation("need_umbrella")).toBe("packing_cover");
  expect(explanation("food_pie")).toBe("packing_food");
  expect(explanation("want_car")).toBe("packing_fun");
});
