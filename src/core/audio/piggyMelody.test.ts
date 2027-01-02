import { expect, it } from "vitest";
import { createPiggyMelody, piggyNotes } from "./piggyMelody";

it("поднимается по пентатонике и остаётся на последней ступени", () => {
  const next = createPiggyMelody();
  expect(piggyNotes.map((_, i) => next(i * 500))).toEqual([...piggyNotes]);
  expect(next(3000)).toBe(piggyNotes[5]);
});

it("сбрасывает ступень после паузы 1800 мс", () => {
  const next = createPiggyMelody();
  next(0);
  expect(next(1799)).toBe(piggyNotes[1]);
  expect(next(3599)).toBe(piggyNotes[0]);
});

it("отсекает быстрые тапы без сдвига ступени или продления блокировки", () => {
  const next = createPiggyMelody();
  next(0);
  expect(next(79)).toBeNull();
  expect(next(80)).toBe(piggyNotes[1]);
  expect(next(100)).toBeNull();
  expect(next(160)).toBe(piggyNotes[2]);
});

it("снятие не повышает ступень", () => {
  const next = createPiggyMelody();
  next(0, false);
  expect(next(500)).toBe(piggyNotes[0]);
});
