// @vitest-environment jsdom
import { beforeEach, it, expect } from "vitest";
import { useGame } from "./index";
import { coins } from "../economy";

const game = useGame.getState;
const child = () => game().profiles[game().active];
beforeEach(() => {
  useGame.setState(useGame.getInitialState(), true);
});

it.each([
  ["food_apple", 1, 1],
  ["food_soup", 2, 2],
  ["food_pie", 3, 3],
] as const)(
  "%s можно покупать снова, сытость ограничена тремя делениями",
  (id, price, gain) => {
    for (let i = 0; i < 6; i++) game().finish("harvest");
    expect(child().satiety).toBe(0);
    for (let n = 1; n <= 4; n++) {
      expect(game().buy(id, coins(price))).toEqual(coins());
      expect(child()).toMatchObject({
        satiety: Math.min(3, n * gain),
        mood: "happy",
        ownedItems: [],
        stats: { needsBought: n, wantsBought: 0, choresCompleted: 6 },
        wallet: coins(14 - n * price),
      });
    }
  },
);

it.each([
  ["need_umbrella", 3, 1, 0],
  ["want_ball", 2, 0, 1],
  ["want_car", 3, 0, 1],
  ["want_lights", 4, 0, 1],
  ["want_helicopter", 5, 0, 1],
] as const)(
  "%s появляется один раз, повторное списание запрещено",
  (id, price, needsBought, wantsBought) => {
    useGame.setState({
      profiles: [
        { ...child(), wallet: coins(10), mood: "neutral", satiety: 1 },
      ],
    });
    game().buy(id, coins(price));
    const bought = child();
    expect(bought).toMatchObject({
      wallet: coins(10 - price),
      satiety: 1,
      ownedItems: [id],
      mood: "happy",
      stats: { needsBought, wantsBought },
    });
    expect(game().buy(id, coins(price))).toBeNull();
    expect(child()).toEqual(bought);
  },
);

it("senior получает сдачу 2 + 1 за яблоко, соседний профиль не меняется", () => {
  const first = child();
  game().addProfile("Старший", "senior", "🐻");
  game().finish("kitchen");
  expect(game().buy("food_apple", coins(0, 0, 1))).toEqual(coins(1, 1));
  expect(child()).toMatchObject({
    wallet: coins(3, 2),
    stats: { needsBought: 1 },
  });
  expect(game().profiles[0]).toEqual(first);
});

it("неверная сумма или отсутствующий номинал не меняют профиль", () => {
  const before = child();
  expect(() => game().buy("want_ball", coins(1))).toThrow();
  expect(() => game().buy("food_apple", coins(2))).toThrow();
  expect(() => game().buy("want_ball", coins(0, 1))).toThrow();
  expect(child()).toEqual(before);
});
