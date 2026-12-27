// @vitest-environment jsdom
import { beforeEach, it, expect } from "vitest";
import { useGame } from "./index";
import { coins } from "../economy";
beforeEach(() => {
  useGame.setState(useGame.getInitialState(), true);
});
const game = useGame.getState;
it.each([
  ["junior", "harvest", coins(4)],
  ["junior", "tidy", coins(4)],
  ["junior", "kitchen", coins(5)],
  ["senior", "harvest", coins(3, 2)],
  ["senior", "tidy", coins(2, 3)],
  ["senior", "kitchen", coins(2, 1, 1)],
  ["senior", "cashier", coins(3, 3)],
  ["senior", "exchange", coins(2, 3)],
  ["senior", "deal", coins(2, 3)],
] as const)("%s: награда за %s", (mode, task, wallet) => {
  game().addProfile("Лисёнок", mode, "fox");
  game().finish(task);
  expect(game().profiles[1]).toMatchObject({
    wallet,
    stats: { choresCompleted: 1 },
    actionsToday: 1,
    satiety: 3,
  });
  expect(game().profiles[0]).toEqual(useGame.getInitialState().profiles[0]);
});
it("младший профиль не получает наград и статистики за старшие игры", () => {
  const before = game().profiles[0];
  game().finish("deal");
  expect(game().profiles[0]).toEqual(before);
});
it.each(["junior", "senior"] as const)(
  "%s: сытость снижается через каждые два дела до нуля и можно продолжать",
  (mode) => {
    game().addProfile("Лисёнок", mode, "fox");
    [3, 2, 2, 1, 1, 0, 0, 0].forEach((satiety, i) => {
      game().finish(i % 2 ? "tidy" : "harvest");
      expect(game().profiles[1]).toMatchObject({
        satiety,
        actionsToday: i + 1,
        stats: { choresCompleted: i + 1 },
      });
    });
    expect(game().profiles[1].mood).toBe("hungry");
  },
);
