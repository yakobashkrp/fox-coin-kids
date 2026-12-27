// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useGame } from "./index";
import { coins, total } from "../economy";
import { newList } from "../economy/shopping";
import { shopItems } from "../data/catalog";

const game = useGame.getState;
const child = () => game().profiles[game().active];
beforeEach(() => {
  vi.useFakeTimers();
  useGame.setState(useGame.getInitialState(), true);
});
afterEach(() => { vi.useRealTimers(); });

it("свободная покупка и повтор не закрывают список, за последний товар даём две единицы", async () => {
  game().finish("balance");
  game().finish("memory");
  game().finish("packing");
  game().buy("want_ball", coins(2));
  expect(child().shoppingList.checked).toEqual([]);
  game().buy("food_apple", coins(1));
  game().buy("food_apple", coins(1));
  await useGame.persist.rehydrate();
  expect(child().shoppingList.checked).toEqual(["food_apple"]);
  expect(child().wallet).toEqual(coins(4));
  game().buy("food_soup", coins(2));
  expect(child().wallet).toEqual(coins(4));
  expect(child().shoppingList).toEqual({ items: ["food_soup", "food_pie"], checked: [] });
  game().buy("food_soup", coins(2));
  expect(child().wallet).toEqual(coins(2));
});

it("старший собирает три позиции, новый список исключает купленные вещи", () => {
  game().addProfile("Лев", "senior", "🐻");
  useGame.setState({ profiles: [game().profiles[0], { ...child(), wallet: coins(10) }] });
  game().buy("food_pie", coins(5));
  game().buy("food_apple", coins(2));
  game().buy("food_soup", coins(3));
  expect(total(child().wallet)).toBe(2);
  expect(child().shoppingList.items).toHaveLength(3);
  expect(game().profiles[0].shoppingList.checked).toEqual([]);
  expect(newList("senior", shopItems, "food_pie").items).toEqual(["food_apple", "food_soup", "food_pie"]);
});

function fullSleep() {
  game().sleepNow();
  vi.setSystemTime(game().sleepUntil!);
  game().advanceSession(0);
}

it("пустая копилка не растёт, за полный сон одна монета даже после повторного wake", () => {
  fullSleep();
  expect(child().growthNotice).toBe(false);
  expect(child().piggyBank).toEqual(coins());
  game().move(coins(1), "deposit");
  fullSleep();
  game().wake();
  expect(child().piggyBank).toEqual(coins(2));
  expect(child().growthNotice).toBe(true);
  game().dismissGrowth();
  expect(child().growthNotice).toBe(false);
});

it("загрузка после сна сохраняет начисление и сброс таймера", async () => {
  game().move(coins(1), "deposit");
  game().sleepNow();
  vi.setSystemTime(game().sleepUntil! + 1);
  await useGame.persist.rehydrate();
  expect(game().sleepUntil).toBeNull();
  await useGame.persist.rehydrate();
  expect(child().piggyBank).toEqual(coins(2));
  expect(JSON.parse(localStorage.getItem("fox-coin-kids")!).state.sleepUntil).toBeNull();
});

it("смена профиля, возраста и досрочное пробуждение сбрасывают сон без начисления", () => {
  game().move(coins(1), "deposit");
  game().sleepNow();
  game().addProfile("Зоя", "junior", "🐐");
  game().move(coins(1), "deposit");
  game().sleepNow();
  game().select(0);
  game().sleepNow();
  game().setAgeMode("senior");
  game().sleepNow();
  vi.setSystemTime(game().sleepUntil! - 1);
  game().wake();
  vi.advanceTimersByTime(1);
  game().advanceSession(0);
  expect(game().profiles.map(p => total(p.piggyBank))).toEqual([1, 1]);
  expect(game().profiles.some(p => p.growthNotice)).toBe(false);
});

it("после снятия пропускаем один полный сон, даже если вернуть монету", async () => {
  game().addProfile("Лев", "senior", "🐻");
  game().move(coins(2), "deposit");
  game().move(coins(1), "withdraw");
  game().move(coins(1), "deposit");
  await useGame.persist.rehydrate();
  fullSleep();
  expect(total(child().piggyBank)).toBe(2);
  fullSleep();
  expect(total(child().piggyBank)).toBe(3);
});

it("версия 4 восстанавливает каждого ребёнка без изменения накоплений", async () => {
  game().move(coins(1), "deposit");
  game().addProfile("Лев", "senior", "🐻");
  const profiles = game().profiles.map(p => ({
    ...p, ownedItems: undefined, shoppingList: undefined, growthNotice: undefined, withdrewSinceSleep: undefined,
  }));
  localStorage.setItem("fox-coin-kids", JSON.stringify({ version: 4, state: { profiles, active: 1 } }));
  await useGame.persist.rehydrate();
  expect(game().active).toBe(1);
  game().profiles.forEach((p, i) => {
    expect(p.shoppingList.items).toHaveLength(i + 2);
    expect(p).toMatchObject({ growthNotice: false, withdrewSinceSleep: false,
      wallet: profiles[i].wallet, piggyBank: profiles[i].piggyBank, name: profiles[i].name });
  });
});
