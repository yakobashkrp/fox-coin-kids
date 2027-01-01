// @vitest-environment jsdom
import { beforeEach, expect, it } from "vitest";
import { eveningAt, seasonAt } from "../data/room";
import { coins } from "../economy";
import { useGame } from "./index";

const game = useGame.getState;
const child = () => game().profiles[game().active];

it("миграция v5 оставляет все профили открытыми и сохраняет прогресс", async () => {
  game().addProfile("Аня", "senior", "🐰");
  game().finish("kitchen");
  const profiles = game().profiles.map(({ lockMode, ...legacy }) => legacy);
  localStorage.setItem("fox-coin-kids", JSON.stringify({ version: 5, state: {
    profiles, active: 1, settings: { voiceEnabled: false },
  } }));
  await useGame.persist.rehydrate();
  expect(game().profiles).toEqual(profiles.map(p => ({ ...p, lockMode: "none" })));
  expect(game().active).toBe(1);
  expect(game().settings).toMatchObject({ pinProfileOnDevice: false, voiceEnabled: false });
  expect(JSON.parse(localStorage.getItem("fox-coin-kids")!).version).toBe(6);
});

it("повреждённый код требует помощи родителя, закрепление принимается только как boolean", async () => {
  localStorage.setItem("fox-coin-kids", JSON.stringify({ version: 6, state: {
    profiles: [{ ...child(), lockMode: "picture", picturePin: ["🍎", "⭐", ""] }],
    settings: { pinProfileOnDevice: "false" },
  } }));
  await useGame.persist.rehydrate();
  expect(child().lockMode).toBe("parent");
  expect(game().enterProfile(0)).toBe(false);
  expect(game().settings.pinProfileOnDevice).toBe(false);
});
beforeEach(() => useGame.setState(useGame.getInitialState(), true));

it("смена зверька меняет только аватар активного профиля", async () => {
  const first = child();
  game().addProfile("Аня", "junior", "🐰");
  game().finish("tree");
  useGame.setState({ profiles: [first, {
    ...child(), wallet: coins(12), ownedItems: ["wear_cap", "want_car"],
    equipped: ["wear_cap"], completedDreams: ["dream_castle"],
    treeDecorations: ["star", "red", "lights"],
  }] });
  const saved = child();
  game().setAvatar("🐐");
  expect(game().profiles).toEqual([first, { ...saved, avatarId: "🐐" }]);
  await useGame.persist.rehydrate();
  expect(child()).toMatchObject({
    avatarId: "🐐", wallet: saved.wallet, equipped: saved.equipped, ownedItems: saved.ownedItems,
    treeDecorations: saved.treeDecorations, completedDreams: saved.completedDreams, stats: saved.stats,
  });
});

it("сезон по местному месяцу и ручной выбор", () => {
  const months = Array.from({ length: 12 }, (_, month) => new Date(2026, month, 1));
  expect(months.map(date => seasonAt("auto", date))).toEqual([
    "winter", "winter", "spring", "spring", "spring", "summer",
    "summer", "summer", "autumn", "autumn", "autumn", "winter",
  ]);
  expect(seasonAt("summer", months[0])).toBe("summer");
  expect(seasonAt("winter", months[6])).toBe("winter");
});

it("вечер длится с 19:00 до 06:59, ручной режим имеет приоритет", () => {
  for (const [hour, minute, evening] of [[6,59,true],[7,0,false],[18,59,false],[19,0,true],[0,0,true]] as const) {
    const date = new Date(2026, 6, 1, hour, minute);
    expect(eveningAt("auto", date)).toBe(evening);
    expect(eveningAt("evening", date)).toBe(true);
    expect(eveningAt("day", date)).toBe(false);
  }
});

it("сохранение v5 без сезонов получает авто и сохраняет настройки и кошелёк", async () => {
  game().configure({ seasonMode: "spring", timeOfDayMode: "day" });
  localStorage.setItem("fox-coin-kids", JSON.stringify({
    version: 5, state: { profiles: [{ ...child(), wallet: coins(13) }],
      settings: { voiceEnabled: false, sessionLimitMinutes: 0 } },
  }));
  await useGame.persist.rehydrate();
  expect(game().settings).toMatchObject({
    seasonMode: "auto", timeOfDayMode: "auto", voiceEnabled: false, sessionLimitMinutes: 0,
  });
  expect(child().wallet).toEqual(coins(13));
});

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

it("переход на режим малыша сохраняет суммы и профили из localStorage v5", async () => {
  game().finish("harvest");
  game().buy("food_apple", coins(1));
  game().addProfile("Саша", "senior", "🐼");
  game().finish("kitchen");
  game().move(coins(0, 1), "deposit");
  game().addBonus(5);
  const profiles = game().profiles;
  const saved = JSON.stringify({ version: 5, state: { profiles, active: 1 } });
  useGame.setState(useGame.getInitialState(), true);
  localStorage.setItem("fox-coin-kids", saved);
  await useGame.persist.rehydrate();
  expect(game().profiles).toEqual(profiles);
  expect(game().active).toBe(1);
  game().setAgeMode("toddler");
  await useGame.persist.rehydrate();
  expect(child()).toMatchObject({
    ageMode: "toddler", wallet: coins(7), piggyBank: coins(2), pendingBonus: coins(5),
    stats: profiles[1].stats, shoppingList: { items: [], checked: [] },
  });
  game().setAgeMode("junior");
  expect(child().wallet).toEqual(coins(7));
  game().setAgeMode("senior");
  expect(child().ageMode).toBe("senior");
  game().addProfile("Маша", "toddler", "🐰");
  expect(child()).toMatchObject({ ageMode: "toddler", wallet: coins(2) });
  expect(game().profiles[0]).toEqual(profiles[0]);
});
