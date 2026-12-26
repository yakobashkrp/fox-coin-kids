// @vitest-environment jsdom
import { beforeEach, expect, it } from "vitest";
import { coins } from "../economy";
import { useGame } from "./index";

const game = useGame.getState;
const child = () => game().profiles[game().active];
beforeEach(() => useGame.setState(useGame.getInitialState(), true));

it("сундук сохраняется до открытия, награда выдаётся один раз и только получателю", async () => {
  const { pendingBonus, ...legacy } = child();
  useGame.setState({ profiles: [legacy] });
  expect(game().claimBonus()).toBeNull();
  game().addBonus(2);
  game().addBonus(5);
  expect(child().wallet).toEqual(coins(2));
  game().addProfile("Маша", "senior", "🐼");
  expect(child().avatarId).toBe("🐼");
  expect(game().claimBonus()).toBeNull();
  game().addBonus(5);
  expect(game().claimBonus()).toEqual(coins(0, 0, 1));
  expect(child().wallet).toEqual(coins(2, 1, 1));
  game().select(0);
  await useGame.persist.rehydrate();
  expect(child().avatarId).toBe("🦊");
  expect(game().claimBonus()).toEqual(coins(7));
  expect(game().claimBonus()).toBeNull();
  expect(child().wallet).toEqual(coins(9));
  game().select(1);
  expect(child().avatarId).toBe("🐼");
});

it("смена возраста сохраняет суммы в трёх местах и допустимые номиналы", () => {
  game().addProfile("Зоя", "senior", "🐰");
  game().move(coins(0, 1), "deposit");
  game().finish("kitchen");
  game().addBonus(5);
  game().setAgeMode("junior");
  expect(child()).toMatchObject({
    wallet: coins(7),
    piggyBank: coins(2),
    pendingBonus: coins(5),
  });
  game().setAgeMode("senior");
  expect(child()).toMatchObject({
    wallet: coins(0, 1, 1),
    piggyBank: coins(0, 1),
    pendingBonus: coins(0, 0, 1),
  });
});

it("удаление сохраняет активный профиль, уникальные идентификаторы и последнего ребёнка", () => {
  game().addProfile("Ира", "junior", "🐰");
  game().addProfile("Вера", "senior", "🐻");
  game().removeProfile(game().profiles[1].id);
  expect(child().avatarId).toBe("🐻");
  game().addProfile("Лёва", "junior", "🐼");
  expect(new Set(game().profiles.map((p) => p.id)).size).toBe(3);
  for (let i = 0; i < 3; i++) game().removeProfile(child().id);
  expect(game().profiles).toHaveLength(1);
  expect(child().avatarId).toBe("🐻");
});
