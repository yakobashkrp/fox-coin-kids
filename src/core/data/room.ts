export const seasons = {
  auto: "Авто", winter: "Зима", spring: "Весна", summer: "Лето", autumn: "Осень",
};
export const lighting = { auto: "Авто", day: "День", evening: "Вечер" };
export type SeasonMode = keyof typeof seasons;
export type TimeOfDayMode = keyof typeof lighting;
export type Season = Exclude<SeasonMode, "auto">;

export function seasonAt(mode: SeasonMode, date: Date): Season {
  if (mode !== "auto") return mode;
  const quarters = ["winter", "spring", "summer", "autumn"] as const;
  return quarters[Math.floor(((date.getMonth() + 1) % 12) / 3)];
}

export function eveningAt(mode: TimeOfDayMode, date: Date) {
  return mode === "auto" ? date.getHours() >= 19 || date.getHours() < 7 : mode === "evening";
}
