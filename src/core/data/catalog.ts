import type { AgeMode } from "./types";

// Цена для младших, цена для старших, прибавка сытости
export const catalog = {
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
  catalog[id][mode === "junior" ? 0 : 1];
export const isFood = (id: ItemId) => catalog[id][2] > 0;
export const isWant = (id: ItemId) => id.startsWith("want_");
export const shopItems = Object.keys(catalog) as ItemId[];

export const dreams = {
  dream_scooter: [6, 15],
  dream_swing: [8, 18],
  dream_treehouse: [10, 20],
} as const;
export const expenses = { event_tire: 2, event_patch: 3 } as const;
export type DreamId = keyof typeof dreams;
export type ExpenseId = keyof typeof expenses;
export const dreamNames: Record<DreamId, string> = {
  dream_scooter: "Самокат",
  dream_swing: "Качели во двор",
  dream_treehouse: "Домик на дереве",
};
export const dreamIds = Object.keys(dreams) as DreamId[];
export const dreamPrice = (id: DreamId, mode: AgeMode) =>
  dreams[id][mode === "junior" ? 0 : 1];
