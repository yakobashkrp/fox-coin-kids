// @vitest-environment jsdom
import { beforeEach, expect, it } from "vitest";
import { coins } from "../economy";
import { useGame } from "./index";

const game = useGame.getState;
const child = () => game().profiles[game().active];
beforeEach(() => {
  useGame.setState(useGame.getInitialState(), true);
});

it("junior меняет цель, получает мечту один раз и забирает сдачу единичками", () => {
  game().chooseDream("dream_treehouse");
  game().finish("kitchen");
  game().finish("kitchen");
  game().move(coins(8), "deposit");
  expect(game().claimDream()).toBe(false);
  expect(() => game().move(coins(1), "withdraw")).toThrow();
  game().chooseDream("dream_scooter");
  expect(child().piggyBank).toEqual(coins(8));
  expect(game().claimDream()).toBe(true);
  expect(game().claimDream()).toBe(false);
  game().chooseDream("dream_scooter");
  expect(child()).toMatchObject({
    selectedDreamId: null,
    completedDreams: ["dream_scooter"],
    wallet: coins(2),
    piggyBank: coins(),
    stats: { coinsSavedTotal: 8 },
  });
});

it("senior возвращает конкретную монету и получает сдачу за мечту в кошелёк", () => {
  const first = child();
  game().addProfile("Кит", "senior", "🐻");
  for (let i = 0; i < 4; i++) game().finish("kitchen");
  game().move(coins(0, 1, 4), "deposit");
  game().move(coins(0, 1), "withdraw");
  expect(() => game().move(coins(0, 1), "withdraw")).toThrow();
  game().chooseDream("dream_swing");
  expect(game().claimDream()).toBe(true);
  expect(child()).toMatchObject({
    wallet: coins(2, 2),
    piggyBank: coins(),
    stats: { coinsSavedTotal: 22 },
  });
  expect(game().profiles[0]).toBe(first);
});

it("покупки и предыдущие мечты остаются в комнате после новой мечты", () => {
  game().buy("want_ball", coins(2));
  game().finish("kitchen");
  game().buy("need_umbrella", coins(3));
  for (const id of ["dream_scooter", "dream_swing"] as const) {
    for (let i = 0; i < 3; i++) game().finish("kitchen");
    game().chooseDream(id);
    game().move(coins(9), "deposit");
    expect(game().claimDream()).toBe(true);
  }
  expect(child()).toMatchObject({
    ownedItems: ["want_ball", "need_umbrella"],
    completedDreams: ["dream_scooter", "dream_swing"],
    wallet: coins(4),
    piggyBank: coins(),
  });
});

it("расходы недоступны младшим и до первой покупки старшего", () => {
  game().nextDay();
  game().buy("food_apple", coins(1));
  game().checkEmergency();
  expect(child().emergency).toBeFalsy();
  expect(game().solveEmergency()).toBe(false);
  game().addProfile("Кит", "senior", "🐻");
  game().nextDay();
  game().checkEmergency();
  expect(child().emergency).toBeFalsy();
});

it("события чередуются, запас доступен, повторное списание и штрафы исключены", () => {
  game().addProfile("Кит", "senior", "🐻");
  game().buy("food_apple", coins(0, 1));
  game().move(coins(2), "deposit");
  game().checkEmergency();
  expect(child().emergency).toBeFalsy();
  game().nextDay();
  game().checkEmergency();
  expect(child().emergency).toBe("event_tire");
  expect(game().solveEmergency()).toBe(true);
  expect(child().piggyBank).toEqual(coins());
  expect(game().solveEmergency()).toBe(false);
  game().checkEmergency();
  expect(child().emergency).toBeNull();
  game().nextDay();
  game().checkEmergency();
  expect(child().emergency).toBeNull();
  game().nextDay();
  game().checkEmergency();
  expect(child().emergency).toBe("event_patch");
  const before = child();
  expect(game().solveEmergency()).toBe(false);
  expect(child()).toBe(before);
  game().finish("kitchen");
  game().checkEmergency();
  expect(game().solveEmergency()).toBe(true);
  expect(child()).toMatchObject({
    wallet: coins(0, 1),
    stats: { emergencyHandled: 2 },
    emergency: null,
  });
});
