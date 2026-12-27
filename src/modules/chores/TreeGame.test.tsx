// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { canPlace, remaining, type Ornament } from "../../core/economy/tree";
import { coins } from "../../core/economy";
import { useGame } from "../../core/store";
import { Workshop } from "./index";
import { pattern } from "./TreeGame";
import { Room } from "../hub/Room";

const game = useGame.getState;
const child = () => game().profiles[game().active];

beforeEach(() => {
  vi.useFakeTimers();
  useGame.setState(useGame.getInitialState(), true);
  game().configure({ seasonMode: "winter", sfxEnabled: false, voiceEnabled: false });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it("ритм повторяется, бюджет сохраняет место для звезды и всех веток", () => {
  for (let variant = 0; variant < 6; variant++) {
    for (let row = 0; row < 3; row++) {
      const [a,b,c,d] = pattern(row, variant);
      expect(a).not.toBe(b);
      expect([c,d]).toEqual([a,b]);
    }
  }
  expect(canPlace([], "star")).toBe(false);
  expect(canPlace(["lights"], "lights")).toBe(false);
  const chosen: Ornament[] = ["lights", "bow", "red"];
  expect(canPlace(chosen, "blue")).toBe(false);
  expect(canPlace(chosen, "star")).toBe(true);
  expect(remaining([...chosen, "star"])).toBe(0);
  expect(canPlace([...chosen, "star"], "star")).toBe(false);
});

it.each(["junior", "senior"] as const)("%s — четыре шага, одна награда, без списаний из кошелька", mode => {
  vi.spyOn(Math, "random").mockReturnValue(0);
  game().setAgeMode(mode);
  render(<Workshop idle={false} home={vi.fn()} />);
  const tap = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
  const wait = () => act(() => vi.advanceTimersByTime(500));
  tap("Наряди ёлку");
  const junior = mode === "junior";
  tap(junior ? "Красный шар" : "Звезда");
  wait();
  expect(screen.getByLabelText("Шаг 1 из 4")).toBeTruthy();
  expect(child().treeDecorations).toEqual([]);
  for (const name of junior ? ["Звезда", "Синий шар", "Красный шар"] : ["Гирлянда", "Бантик", "Красный шар"]) {
    tap(name);
    tap(name);
    wait();
  }
  expect(child().treeLevel).toBe(0);
  const branchItems = junior ? ["branchStar", "blue", "red"] : ["lights", "bow", "red"];
  expect(child().treeDecorations).toEqual(branchItems);
  if (!junior) expect(screen.getByLabelText("Бюджет").textContent).toBe("4");
  tap("Звезда");
  tap("Звезда");
  wait();
  expect(child()).toMatchObject({ actionsToday: 1, treeLevel: 1, wallet: junior ? coins(4) : coins(0, 3) });
  expect(document.querySelector(".fir-snow")).toBeTruthy();
  expect(child().treeDecorations).toEqual([...branchItems, "star"]);
  const { container } = render(<Room {...child()} />);
  const tree = container.querySelector(".tree")!;
  expect(tree.querySelector(".fir-crown")).toBeTruthy();
  for (const kind of ["red", "blue", "lights", "bow", "star"]) {
    expect(!!tree.querySelector(`[data-ornament="${kind}"]`), kind).toBe(kind === "star" || branchItems.includes(kind));
  }
});

it("версия 3 восстанавливает украшения по уровню, новые покупки остаются в своём профиле", async () => {
  const { treeDecorations, ...legacy } = child();
  const profiles = [1, 2, 3].map(treeLevel => ({ ...legacy, treeLevel, id: String(treeLevel) }));
  localStorage.setItem("fox-coin-kids", JSON.stringify({ version: 3, state: { profiles } }));
  await useGame.persist.rehydrate();
  const first = ["red", "blue", "star"];
  expect(game().profiles.map(p => p.treeDecorations)).toEqual([
    first, [...first, "lights"], [...first, "lights", "bow"],
  ]);
  game().decorateTree("bow");
  game().decorateTree("bow");
  game().finish("tree");
  await useGame.persist.rehydrate();
  expect(child().treeDecorations).toEqual([...first, "bow"]);
  game().select(1);
  expect(child().treeDecorations).toEqual([...first, "lights"]);
});

it("старый профиль получает пустую ёлку, новый наряд сохраняется отдельно для каждого", async () => {
  const { treeLevel, ...legacy } = child();
  localStorage.setItem("fox-coin-kids", JSON.stringify({ version: 2, state: {
    profiles: [{ ...legacy, wallet: coins(12), completedDreams: ["dream_castle"] }],
  }}));
  await useGame.persist.rehydrate();
  expect(child()).toMatchObject({ treeLevel: 0, wallet: coins(12), completedDreams: ["dream_castle"] });
  for (const level of [1, 2, 3, 3]) {
    game().finish("tree");
    expect(child().treeLevel).toBe(level);
  }
  game().addProfile("Зоя", "senior", "🐐");
  expect(child().treeLevel).toBe(0);
  const saved = localStorage.getItem("fox-coin-kids")!;
  useGame.setState(useGame.getInitialState(), true);
  localStorage.setItem("fox-coin-kids", saved);
  await useGame.persist.rehydrate();
  expect(child()).toMatchObject({ treeLevel: 0, avatarId: "🐐" });
  game().select(0);
  expect(child()).toMatchObject({ treeLevel: 3, wallet: coins(20), completedDreams: ["dream_castle"] });
});
