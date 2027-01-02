import { expect, it } from "vitest";
import { createOddDeck } from "./odd";

it("Старшая колода — шесть разных карточек и один ответ без повторов раундов", () => {
  const deck = createOddDeck();
  const seen = new Set<string>();
  let last = "";
  for (let i = 0; i < 30; i++) {
    const cards = deck.peek(1);
    const { group, answer } = cards[0];
    const names = [...group, answer];
    expect(names).toHaveLength(6);
    expect(new Set(names).size).toBe(6);
    expect(names.filter(name => name === answer)).toHaveLength(1);
    const key = names.sort().join();
    expect(key).not.toBe(last);
    last = key;
    seen.add(key);
    deck.commit(cards);
    if (i === 14) expect(seen.size).toBe(15);
  }
});
