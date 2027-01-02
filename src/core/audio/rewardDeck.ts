import type { Cue } from "../data/script";

export const rewardKeys = [
  "reward_1", "reward_2", "reward_3", "reward_4",
  "reward_5", "reward_6", "reward_7", "reward_8",
] as const satisfies readonly Cue[];

export function createRewardDeck(random = Math.random) {
  let deck: (typeof rewardKeys[number])[] = [];
  let previous: typeof rewardKeys[number] | undefined;
  return () => {
    if (!deck.length) {
      deck = [...rewardKeys];
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      if (deck[0] === previous) [deck[0], deck[1]] = [deck[1], deck[0]];
    }
    previous = deck.shift()!;
    return previous;
  };
}
