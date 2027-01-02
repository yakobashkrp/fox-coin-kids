import { expect, it } from "vitest";
import { accepts, shiftLength, createCafeDeck, type Order } from "./cafe";
import { changeFor } from "../../core/economy";
import { registerHint, registerRounds } from "../../core/economy/rounds";

it.each([2,3,4])("Кафе — по %i слоя, без повторов на стыке колод", size => {
  let seed = 17;
  const deck = createCafeDeck(() => (seed = seed * 16807 % 2147483647) / 2147483647);
  let last: Order | undefined;
  for (let round = 0; round < 20; round++) {
    const dishes = new Set<string>();
    for (let i = 0; i < 4; i++) {
      const order = deck.peek(size);
      expect(deck.peek(size)).toBe(order);
      deck.commit(order);
      deck.commit(order);
      dishes.add(order.dish);
      expect(order.dish).not.toBe(last?.dish);
      expect(new Set(order.recipe)).not.toEqual(new Set(last?.recipe));
      expect(new Set(order.recipe).size).toBe(size);
      order.recipe.forEach((food, step) => {
        expect(order.options).toContain(food);
        expect(accepts(order.recipe, step, food)).toBe(true);
        expect(accepts(order.recipe, step, order.recipe[(step+1)%size])).toBe(false);
        expect(accepts(order.recipe, step, food === "cream" ? "olive" : "cream")).toBe(false);
      });
      expect(accepts(order.recipe, size, order.recipe[0])).toBe(false);
      last = order;
    }
    expect(dishes).toEqual(new Set(["pizza","burger","cake","cone"]));
  }
});

it.each([[false,0,6],[true,0,4],[true,1,6],[true,2,2]] as const)(
  "Касса senior=%s раунд %i — цель %i и три состояния", (senior, index, target) => {
    const { paid, price, exact } = registerRounds(senior)[index];
    const check = (amount: number) => registerHint(paid, changeFor(amount), price, exact);
    expect(check(target - 1)).toMatchObject({ status:"short", target });
    expect(check(target).status).toBe("exact");
    expect(check(target + 1).status).toBe("over");
    expect(check(target + 1).remove).toBeDefined();
  });

it.each([[true,false,1],[false,false,2],[false,true,3]] as const)(
  "Смена toddler=%s senior=%s — %i разных блюд", (toddler, senior, expected) => {
    const deck = createCafeDeck(() => 0);
    const length = shiftLength({ toddler, senior });
    expect(length).toBe(expected);
    for (let round = 0; round < 12; round++) {
      const orders: Order[] = [];
      for (let i = 0; i < length; i++) {
        const order = deck.peek(length + 1, orders.map(o => o.dish));
        deck.commit(order);
        orders.push(order);
      }
      expect(new Set(orders.map(o => o.dish)).size).toBe(length);
      expect(new Set(orders.map(o => [...o.recipe].sort().join())).size).toBe(length);
    }
  });
