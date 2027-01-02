import { expect, it } from "vitest";
import { createRewardDeck, rewardKeys } from "./rewardDeck";

it("проходит всю колоду без повторов, включая границы кругов", () => {
  for (const random of [() => 0, () => 0.999, Math.random]) {
    const next = createRewardDeck(random);
    let previous: string | undefined;
    for (let round = 0; round < 20; round++) {
      const seen = new Set<string>();
      for (let i = 0; i < rewardKeys.length; i++) {
        const key = next();
        expect(key).not.toBe(previous);
        seen.add(key);
        previous = key;
      }
      expect(seen).toEqual(new Set(rewardKeys));
    }
  }
});
