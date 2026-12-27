// @vitest-environment jsdom
import { beforeEach, expect, it } from "vitest";
import { coins } from "../economy";
import { dreamIds, extras, priceFor } from "../data/catalog";
import { stickers } from "./collection";
import { useGame } from "./index";

const game = useGame.getState;
const child = () => game().profiles[game().active];
beforeEach(() => {
  useGame.setState(useGame.getInitialState(), true);
});

it("лишняя монета не списывается, с пятёрки за кепку есть сдача", () => {
  game().addProfile("Заяц", "senior", "🐰");
  game().finish("kitchen");
  const before = child();
  expect(() => game().buy("wear_cap", coins(1, 0, 1))).toThrow();
  expect(child()).toBe(before);
  expect(game().buy("wear_cap", coins(0, 0, 1))).toEqual(coins(1));
  expect(child().wallet).toEqual(coins(3, 1));
});

it("неполный профиль текущей версии сохраняет деньги, цель и только свои вещи", async () => {
  const profile = {
    ...child(), wallet: coins(7), piggyBank: coins(9), selectedDreamId: "dream_castle",
    stickers: null, ownedItems: ["wear_cap", "wear_crown"],
    equipped: ["wear_cap", "wear_crown", "wear_crown", "decor_lamp"],
  };
  localStorage.setItem("fox-coin-kids", JSON.stringify({
    version: 2, state: { profiles: [profile] },
  }));
  await useGame.persist.rehydrate();
  expect(child()).toMatchObject({
    wallet: coins(7), piggyBank: coins(9), selectedDreamId: "dream_castle",
    equipped: ["wear_crown"], stickers: ["sticker_buy", "sticker_save", "sticker_wear"],
  });
});

it("вещи покупаются один раз, переключаются бесплатно и остаются у владельца", async () => {
  useGame.setState({ profiles: [{ ...child(), wallet: coins(20) }] });
  game().toggleItem("wear_cap");
  expect(child().equipped).toEqual([]);
  for (const [id, price] of [["wear_cap", 4], ["decor_rug", 5], ["wear_crown", 10]] as const) {
    expect(game().buy(id, coins(price))).toEqual(coins());
    expect(game().buy(id, coins(price))).toBeNull();
    expect(child().equipped).toContain(id);
  }
  await useGame.persist.rehydrate();
  expect(child().equipped).toEqual(["decor_rug", "wear_crown"]);
  game().toggleItem("decor_rug");
  game().toggleItem("wear_crown");
  await useGame.persist.rehydrate();
  expect(child().equipped).toEqual([]);
  expect(child().wallet).toEqual(coins(1));
  expect(child().stickers).toEqual(["sticker_buy", "sticker_wear", "sticker_decor"]);
  game().addProfile("Лиса", "senior", "🦊");
  expect(child().stickers).toEqual([]);
  expect(child().ownedItems).toEqual([]);
});

it("каждая покупка сразу активна, замена головного убора сохраняет остальные вещи", async () => {
  useGame.setState({ profiles: [{ ...child(), wallet: coins(100) }] });
  for (const id of extras) {
    game().buy(id, coins(priceFor(id, child().ageMode)));
    expect(child().equipped).toContain(id);
  }
  expect(child().equipped).toEqual(extras.filter(id => id !== "wear_cap"));
  game().toggleItem("wear_cap");
  game().toggleItem("decor_lamp");
  const saved = localStorage.getItem("fox-coin-kids")!;
  useGame.setState(useGame.getInitialState(), true);
  localStorage.setItem("fox-coin-kids", saved);
  await useGame.persist.rehydrate();
  expect([...child().equipped].sort()).toEqual(
    extras.filter(id => id !== "wear_crown" && id !== "decor_lamp").sort(),
  );
  expect(child().ownedItems).toEqual(extras);
});

it("профиль без equipped активирует покупки по порядку и пропускает неизвестные ID", async () => {
  const { equipped, ...old } = child();
  const ownedItems = ["wear_crown", "decor_flags", "wear_cap", "wear_old", "want_ball"];
  localStorage.setItem("fox-coin-kids", JSON.stringify({
    version: 1, state: { profiles: [{ ...old, ownedItems }] },
  }));
  await useGame.persist.rehydrate();
  expect(child().equipped).toEqual(["decor_flags", "wear_cap"]);
  expect(child().ownedItems).toEqual(ownedItems);
});

it.each([["dream_bike", 20], ["dream_rocket", 30], ["dream_castle", 40]] as const)(
  "%s списывает ровно цену один раз", (id, price) => {
    useGame.setState({ profiles: [{ ...child(), piggyBank: coins(price - 1) }] });
    game().chooseDream(id);
    expect(game().claimDream()).toBe(false);
    game().move(coins(2), "deposit");
    expect(game().claimDream()).toBe(true);
    game().chooseDream(id);
    expect(game().claimDream()).toBe(false);
    expect(child()).toMatchObject({
      completedDreams: [id], selectedDreamId: null, wallet: coins(), piggyBank: coins(1),
    });
  },
);

it("десять наклеек выдаются за действия и не исчезают при голоде", async () => {
  game().finish("kitchen");
  expect(child().stickers).toEqual(["sticker_coin"]);
  game().finish("kitchen");
  game().finish("kitchen");
  expect(child().stickers).toEqual(["sticker_coin", "sticker_three"]);
  expect(game().resolveStory(0, 0)).toBe(true);
  for (let i = 3; i < 10; i++) game().finish("kitchen");
  game().buy("food_pie", coins(3));
  game().nextDay();
  game().buy("wear_cap", coins(4));
  game().buy("decor_rug", coins(5));
  game().finish("kitchen");
  game().move(coins(20), "deposit");
  game().chooseDream("dream_bike");
  expect(game().claimDream()).toBe(true);
  await useGame.persist.rehydrate();
  expect(child().stickers).toEqual(stickers);
});

it("версия 1 восстанавливает достижения по истории и сохраняет настройки и трофеи", async () => {
  const { equipped, stickers, ...old } = child();
  localStorage.setItem("fox-coin-kids", JSON.stringify({
    version: 1,
    state: {
      settings: { ...game().settings, sessionLimitMinutes: 0 },
      profiles: [{ ...old, completedDreams: ["dream_swing"], lastStory: 0,
        stats: { ...old.stats, choresCompleted: 3, coinsSavedTotal: 8 } }],
    },
  }));
  await useGame.persist.rehydrate();
  expect(game().settings.sessionLimitMinutes).toBe(0);
  expect(child()).toMatchObject({
    equipped: [], completedDreams: ["dream_swing"],
    stickers: ["sticker_coin", "sticker_three", "sticker_save", "sticker_story", "sticker_dream"],
  });
});

it("все три мечты и остаток копилки восстанавливаются из localStorage", async () => {
  useGame.setState({ profiles: [{ ...child(), piggyBank: coins(91) }] });
  for (const id of dreamIds) {
    game().chooseDream(id);
    expect(game().claimDream()).toBe(true);
  }
  const saved = localStorage.getItem("fox-coin-kids")!;
  useGame.setState(useGame.getInitialState(), true);
  localStorage.setItem("fox-coin-kids", saved);
  await useGame.persist.rehydrate();
  expect(child()).toMatchObject({
    completedDreams: dreamIds, piggyBank: coins(1), selectedDreamId: null,
  });
});
