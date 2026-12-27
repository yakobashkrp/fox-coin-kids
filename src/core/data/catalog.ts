import type { AgeMode } from "./types";

// Цена для младших, цена для старших, прибавка сытости
export const catalog = {
  wear_cap: [4, 4, 0],
  wear_glasses: [6, 6, 0],
  wear_bow: [5, 5, 0],
  wear_scarf: [8, 8, 0],
  wear_crown: [10, 10, 0],
  decor_rug: [5, 5, 0],
  decor_lamp: [7, 7, 0],
  decor_picture: [9, 9, 0],
  decor_flags: [12, 12, 0],
  decor_flower: [6, 6, 0],
  food_apple: [1, 2, 1],
  food_soup: [2, 3, 2],
  food_pie: [3, 5, 3],
  need_umbrella: [3, 4, 0],
  want_ball: [2, 3, 0],
  want_car: [3, 5, 0],
  want_lights: [4, 6, 0],
  want_helicopter: [5, 8, 0],
} as const;
export type ItemId = keyof typeof catalog;
export const itemNames: Record<ItemId, string> = {
  wear_cap: "Кепка",
  wear_glasses: "Очки",
  wear_bow: "Бантик",
  wear_scarf: "Шарф",
  wear_crown: "Корона",
  decor_rug: "Коврик",
  decor_lamp: "Лампа",
  decor_picture: "Картина",
  decor_flags: "Гирлянда",
  decor_flower: "Цветок",
  food_apple: "Хрустящее яблоко",
  food_soup: "Тёплый супчик",
  food_pie: "Ягодный пирог",
  need_umbrella: "Зонтик от дождя",
  want_ball: "Яркий мячик",
  want_car: "Деревянная машинка",
  want_lights: "Звёздная гирлянда",
  want_helicopter: "Вертолётик",
};
export const priceFor = (id: ItemId, mode: AgeMode) =>
  mode === "toddler" && (isFood(id) || id.startsWith("want_"))
    ? Math.min(2, catalog[id][0])
    : catalog[id][mode !== "senior" ? 0 : 1];
export const isFood = (id: ItemId) => catalog[id][2] > 0;
export type Extra = Extract<ItemId, `wear_${string}` | `decor_${string}`>;
export const isExtra = (id: string): id is Extra =>
  Object.hasOwn(catalog, id) && (id.startsWith("wear_") || id.startsWith("decor_"));
export const isWant = (id: ItemId) => id.startsWith("want_") || isExtra(id);
const items = Object.keys(catalog) as ItemId[];
export const shopItems = items.filter(id => !isExtra(id));
export const extras = items.filter(isExtra);

export const dreamIds = ["dream_bike", "dream_rocket", "dream_castle"] as const;
export const dreams = {
  dream_bike: [20, 20],
  dream_rocket: [30, 30],
  dream_castle: [40, 40],
  // Старые цели остаются в сохранениях и в комнате.
  dream_scooter: [6, 15],
  dream_swing: [8, 18],
  dream_treehouse: [10, 20],
} as const;
export const expenses = { event_tire: 2, event_patch: 3 } as const;
export type DreamId = keyof typeof dreams;
export type ExpenseId = keyof typeof expenses;
export const dreamNames: Record<DreamId, string> = {
  dream_bike: "Велосипед",
  dream_rocket: "Ракета",
  dream_castle: "Замок",
  dream_scooter: "Самокат",
  dream_swing: "Качели во двор",
  dream_treehouse: "Домик на дереве",
};
export const isBigDream = (id: DreamId) => dreamIds.some(d => d === id);
export const dreamPrice = (id: DreamId, mode: AgeMode) =>
  dreams[id][mode !== "senior" ? 0 : 1];
