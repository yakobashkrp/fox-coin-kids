import { canEnter, restoreLock, validPin } from "./locks";
import { seasons, lighting } from "../data/room";
import { dilemmas } from "../data/dilemmas";
import { prices } from "../economy/tree";
import { checkPurchase, newList, restoreList } from "../economy/shopping";
import { readAgeMode, type TreeDecoration } from "../data/types";
import { collect, equip, restoreCollection, toggle } from "./collection";
import { isBigDream, isExtra, type Extra } from "../data/catalog";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  catalog,
  dreamPrice,
  expenses,
  type DreamId,
  type ExpenseId,
  isFood,
  isWant,
  priceFor,
  type ItemId,
} from "../data/catalog";
import type {
  AgeMode,
  CoinDenomination,
  ChildProfile,
  AppSettings,
  WalletCoins,
} from "../data/types";
import {
  spend,
  canAfford,
  coins,
  initialWallet,
  taskAvailable,
  credit,
  reward,
  transfer,
  total,
  checkoutPayment,
  coinsFor,
  payDream,
  payRepair,
} from "../economy";
const initialStats = {
  choresCompleted: 0,
  needsBought: 0,
  wantsBought: 0,
  coinsSavedTotal: 0,
  emergencyHandled: 0,
};
function restoreTree(child: ChildProfile) {
  const treeLevel = Number.isInteger(child.treeLevel) ? Math.min(3, Math.max(0, child.treeLevel)) : 0;
  const saved = child.treeDecorations;
  if (Array.isArray(saved)) {
    const valid = saved.filter(id => typeof id === "string" && (id === "branchStar" || Object.hasOwn(prices, id)));
    return { treeLevel, treeDecorations: [...new Set(valid)] };
  }
  // В старой игре каждый завершённый раунд требовал звезду на макушке.
  const treeDecorations: TreeDecoration[] = treeLevel ? ["red", "blue", "star"] : [];
  if (treeLevel >= 2) treeDecorations.push("lights");
  if (treeLevel >= 3) treeDecorations.push("bow");
  return { treeLevel, treeDecorations };
}

function profile(
  id: string,
  name: string,
  ageMode: AgeMode,
  avatarId: string,
): ChildProfile {
  return {
    id,
    name,
    ageMode,
    avatarId,
    lockMode: "none",
    wallet: initialWallet(ageMode),
    pendingBonus: coins(),
    piggyBank: coins(),
    shoppingList: newList(ageMode, []),
    withdrewSinceSleep: false,
    growthNotice: false,
    selectedDreamId: null,
    completedDreams: [],
    treeLevel: 0,
    treeDecorations: [],
    ownedItems: [],
    stickers: [],
    equipped: [],
    satiety: 3,
    mood: "happy",
    dayCount: 1,
    actionsToday: 0,
    stats: { ...initialStats },
  };
}
interface Game {
  profiles: ChildProfile[];
  active: number;
  settings: AppSettings;
  sleepUntil: number | null;
  sessionElapsedSec: number;
  advanceSession: (seconds: number, busy?: boolean) => void;
  sleepNow: () => void;
  wake: () => void;
  dismissGrowth: () => void;
  setAvatar: (avatarId: string) => void;
  addProfile: (name: string, mode: AgeMode, avatar: string) => void;
  select: (index: number) => void;
  enterProfile: (index: number, proof?: string[] | "parent") => boolean;
  setLock: (mode: ChildProfile["lockMode"], pin?: string[]) => void;
  removeProfile: (id: string) => void;
  setAgeMode: (mode: AgeMode) => void;
  addBonus: (value: CoinDenomination) => void;
  claimBonus: () => WalletCoins | null;
  configure: (settings: Partial<AppSettings>) => void;
  move: (c: WalletCoins, direction: "deposit" | "withdraw") => void;
  chooseDream: (id: DreamId) => void;
  claimDream: () => boolean;
  checkEmergency: () => ExpenseId | null;
  solveEmergency: () => boolean;
  resolveStory: (index: number, choice: number) => boolean;
  decorateTree: (kind: Exclude<TreeDecoration, "star">) => void;
  finish: (task: Parameters<typeof reward>[1]) => void;
  nextDay: () => void;
  toggleItem: (id: Extra) => void;
  buy: (id: ItemId, c: WalletCoins) => WalletCoins | null;
}
const hunger = (p: ChildProfile) => {
  const satiety = Math.max(0, p.satiety - 1) as ChildProfile["satiety"];
  return { satiety, mood: satiety ? p.mood : ("hungry" as const) };
};
// Перебираем истории по кругу, пропуская недоступные по цене.
export function nextStory(p: ChildProfile) {
  if (!p.pendingStories) return null;
  for (let step = 1; step <= dilemmas.length; step++) {
    const index = ((p.lastStory ?? -1) + step) % dilemmas.length;
    if (index !== p.lastStory &&
        dilemmas[index].choices.every(c => canAfford(p.wallet, c.price))) return index;
  }
  return null;
}
const freshSession = { sleepUntil: null, sessionElapsedSec: 0 };

function awake(child: ChildProfile): ChildProfile {
  return child.mood === "sleepy" || child.mood === "sleeping"
    ? { ...child, mood: "happy" } : child;
}

function switchProfile(profiles: ChildProfile[], active: number) {
  return {
    ...freshSession, active,
    profiles: profiles.map((child, i) => i === active ? awake(child) : child),
  };
}

export const useGame = create<Game>()(
  persist(
    (set, get) => {
      const update = (fn: (p: ChildProfile) => Partial<ChildProfile>) =>
        set((s) => ({
          profiles: s.profiles.map((p, i) =>
            i === s.active ? applyChanges(p, fn(p)) : p,
          ),
        }));
      function applyChanges(child: ChildProfile, patch: Partial<ChildProfile>) {
        if (patch.piggyBank && total(patch.piggyBank) < total(child.piggyBank))
          patch.withdrewSinceSleep = true;
        return collect({ ...child, ...patch }, patch.satiety === 3);
      }
      return {
        profiles: [profile("1", "Тим", "junior", "🦊")],
        active: 0,
        settings: {
          pinProfileOnDevice: false,
          seasonMode: "auto",
          timeOfDayMode: "auto",
          musicEnabled: true,
          voiceEnabled: true,
          sfxEnabled: true,
          sessionLimitMinutes: 15,
          sleepDurationMinutes: 15,
        },
        sessionElapsedSec: 0,
        sleepUntil: null,
        sleepNow: () => {
          const { settings, sleepUntil } = get();
          if (sleepUntil === null && settings.sleepDurationMinutes > 0)
            set({
              sleepUntil: Date.now() + settings.sleepDurationMinutes * 60_000,
            });
        },
        dismissGrowth: () => update(() => ({ growthNotice: false })),
        wake: () => set(s => {
          const next = switchProfile(s.profiles, s.active);
          const until = s.sleepUntil;
          if (!until || !Number.isFinite(until) || until < 0 || Date.now() < until) return next;
          const child = next.profiles[s.active];
          const grow = !child.withdrewSinceSleep && total(child.piggyBank) > 0;
          next.profiles[s.active] = {
            ...child, withdrewSinceSleep: false,
            ...(grow && { piggyBank: credit(child.piggyBank, coins(1)), growthNotice: true }),
          };
          return next;
        }),
        advanceSession: (seconds, busy = false) => {
          const state = get();
          if (state.sleepUntil !== null) {
            if (Date.now() >= state.sleepUntil) state.wake();
            return;
          }
          const limit = state.settings.sessionLimitMinutes * 60;
          if (!limit) return;
          const sessionElapsedSec =
            state.sessionElapsedSec + Math.max(0, seconds);
          if (sessionElapsedSec >= limit && !busy) state.sleepNow();
          else if (seconds > 0) set({ sessionElapsedSec });
        },
        configure: (patch) =>
          set((s) => ({
            settings: {
              ...s.settings, ...patch,
              ...(patch.pinProfileOnDevice !== undefined && {
                pinnedProfileId: patch.pinProfileOnDevice ? s.profiles[s.active].id : undefined,
              }),
            },
            ...(patch.sessionLimitMinutes === 0 && { sessionElapsedSec: 0 }),
          })),
        setAvatar: (avatarId) => set(s => ({
          profiles: s.profiles.map((child, i) => i === s.active ? { ...child, avatarId } : child),
        })),
        select: (active) => set((s) => (s.profiles[active] && active !== s.active ? switchProfile(s.profiles, active) : s)),
        enterProfile: (index, proof) => {
          const state = get();
          const child = state.profiles[index];
          if (!child || !canEnter(child, proof)) return false;
          state.select(index);
          return true;
        },
        setLock: (lockMode, pin) => {
          if (lockMode === "picture" && !validPin(pin)) return;
          const picturePin = lockMode === "picture" ? pin?.slice() : undefined;
          set(s => ({
            profiles: s.profiles.map((child, i) => i === s.active
              ? { ...child, lockMode, picturePin } : child),
          }));
        },
        removeProfile: (id) =>
          set((s) => {
            if (s.profiles.length === 1) return s;
            const profiles = s.profiles.filter((p) => p.id !== id);
            const active = Math.max(0, profiles.indexOf(s.profiles[s.active]));
            const next = s.profiles[s.active].id === id ? switchProfile(profiles, active) : { profiles, active };
            if (s.settings.pinnedProfileId !== id) return next;
            return { ...next, settings: { ...s.settings, pinProfileOnDevice: false, pinnedProfileId: undefined } };
          }),
        setAgeMode: (ageMode) =>
          set(s => {
            const child = s.profiles[s.active];
            if (ageMode === child.ageMode) return s;
            const exchange = (funds: WalletCoins) => coinsFor(ageMode, total(funds));
            const profiles = [...s.profiles];
            profiles[s.active] = {
              ...child, ageMode,
              shoppingList: newList(ageMode, child.ownedItems),
              wallet: exchange(child.wallet),
              piggyBank: exchange(child.piggyBank),
              pendingBonus: exchange(child.pendingBonus ?? coins()),
            };
            return switchProfile(profiles, s.active);
          }),
        addBonus: (value) =>
          update((p) => ({
            pendingBonus: credit(
              p.pendingBonus ?? coins(),
              coinsFor(p.ageMode, value),
            ),
          })),
        claimBonus: () => {
          const { profiles, active } = get();
          const bonus = profiles[active].pendingBonus;
          if (!bonus || !total(bonus)) return null;
          update((p) => ({
            wallet: credit(p.wallet, bonus),
            pendingBonus: coins(),
          }));
          return bonus;
        },
        addProfile: (name, mode, avatar) =>
          set((s) =>
            s.profiles.length >= 4 || !name.trim()
              ? s
              : {
                  ...freshSession,
                  active: s.profiles.length,
                  profiles: [
                    ...s.profiles,
                    profile(
                      String(
                        1 + Math.max(...s.profiles.map((p) => Number(p.id))),
                      ),
                      name.trim(),
                      mode,
                      avatar,
                    ),
                  ],
                },
          ),
        move: (c, d) =>
          update((p) => ({
            ...transfer(p.ageMode, p.wallet, p.piggyBank, c, d),
            stats: {
              ...p.stats,
              coinsSavedTotal:
                p.stats.coinsSavedTotal + (d === "deposit" ? total(c) : 0),
            },
          })),
        chooseDream: (id) =>
          update((p) =>
            p.completedDreams.includes(id) ? {} : { selectedDreamId: id },
          ),
        claimDream: () => {
          const { profiles, active } = get();
          const child = profiles[active];
          const id = child.selectedDreamId;
          if (!id || child.completedDreams.includes(id)) return false;
          const price = dreamPrice(id, child.ageMode);
          const payment = isBigDream(id)
            ? { piggyBank: spend(child.ageMode, child.piggyBank, price) }
            : payDream(child.ageMode, child.wallet, child.piggyBank, price);
          if (!payment?.piggyBank) return false;
          const piggyBank = payment.piggyBank;
          update((p) => ({
            ...payment,
            piggyBank,
            selectedDreamId: null,
            completedDreams: [...p.completedDreams, id],
            mood: "happy",
          }));
          return true;
        },
        checkEmergency: () => {
          const { profiles, active } = get();
          const p = profiles[active];
          if (p.ageMode !== "senior") return null;
          if (p.emergency) return p.emergency;
          if (
            p.stats.needsBought + p.stats.wantsBought < 1 ||
            p.dayCount - (p.lastEmergencyDay ?? 0) < 2
          )
            return null;
          const emergency =
            p.stats.emergencyHandled % 2 ? "event_patch" : "event_tire";
          update(() => ({ emergency, lastEmergencyDay: p.dayCount }));
          return emergency;
        },
        solveEmergency: () => {
          const { profiles, active } = get();
          const child = profiles[active];
          if (child.ageMode !== "senior" || !child.emergency) return false;
          const payment = payRepair(
            child.wallet,
            child.piggyBank,
            expenses[child.emergency],
          );
          if (!payment) return false;
          update((p) => ({
            ...payment,
            emergency: null,
            lastEmergencyDay: p.dayCount,
            stats: {
              ...p.stats,
              emergencyHandled: p.stats.emergencyHandled + 1,
            },
          }));
          return true;
        },
        resolveStory: (index, choice) => {
          const { profiles, active } = get();
          const child = profiles[active];
          if (nextStory(child) !== index) return false;
          const option = dilemmas[index].choices[choice];
          if (!option) return false;
          const { price, effect } = option;
          const wallet = spend(child.ageMode, child.wallet, price);
          if (!wallet) return false;
          const saved = effect === "deposit" ? price : 0;
          update((p) => ({
            pendingStories: (p.pendingStories ?? 1) - 1,
            lastStory: index,
            wallet: effect === "gift" ? credit(wallet, coins(1)) : wallet,
            piggyBank: credit(p.piggyBank, coinsFor(p.ageMode, saved)),
            stats: { ...p.stats, coinsSavedTotal: p.stats.coinsSavedTotal + saved },
            mood: "happy",
            ...(effect === "food" && { satiety: Math.min(3, p.satiety + 1) as ChildProfile["satiety"] }),
            ...(effect === "umbrella" && !p.ownedItems.includes("need_umbrella") &&
              { ownedItems: [...p.ownedItems, "need_umbrella"] }),
          }));
          return true;
        },
        decorateTree: kind => update(p => ({
          treeDecorations: [...new Set([...p.treeDecorations, kind])],
        })),
        finish: (task) => {
          const { profiles, active } = get();
          if (!taskAvailable(profiles[active].ageMode, task)) return;
          update((p) => ({
            ...(task === "tree" && {
              treeLevel: Math.min(3, p.treeLevel + 1),
              treeDecorations: [...new Set([...p.treeDecorations, "star" as const])],
            }),
            wallet: credit(p.wallet, reward(p.ageMode, task)),
            actionsToday: p.actionsToday + 1,
            stats: { ...p.stats, choresCompleted: p.stats.choresCompleted + 1 },
            ...((p.stats.choresCompleted + 1) % 2 === 0
              ? { ...hunger(p), pendingStories: (p.pendingStories ?? 0) + 1 }
              : {}),
          }));
        },
        nextDay: () =>
          update((p) => ({
            ...hunger(p),
            dayCount: p.dayCount + 1,
            actionsToday: 0,
          })),
        toggleItem: (id) => {
          const { profiles, active } = get();
          if (!isExtra(id) || !profiles[active].ownedItems.includes(id)) return;
          update(p => ({ equipped: toggle(p.equipped, id) }));
        },
        buy: (id, c) => {
          const { profiles, active } = get();
          const child = profiles[active];
          if (!isFood(id) && child.ownedItems.includes(id)) return null;
          const { wallet, change } = checkoutPayment(
            child.ageMode,
            child.wallet,
            c,
            priceFor(id, child.ageMode),
          );
          const stat = isWant(id) ? "wantsBought" : "needsBought";
          const ownedItems = isFood(id) ? child.ownedItems : [...child.ownedItems, id];
          update((p) => ({
            ...checkPurchase(p, id, ownedItems, wallet),
            ownedItems,
            ...(isExtra(id) && { equipped: equip(p.equipped, id) }),
            ...(isFood(id) && {
              satiety: Math.min(3, p.satiety + catalog[id][2]) as ChildProfile["satiety"],
            }),
            mood: "happy",
            stats: { ...p.stats, [stat]: p.stats[stat] + 1 },
          }));
          return change;
        },
      };
    },
    {
      name: "fox-coin-kids",
      storage: createJSONStorage(() => {
        // Если запись запрещена, не восстанавливаем старый профиль поверх текущей игры.
        const session = new Map<string, string | null>();
        return {
          getItem(key) {
            if (session.has(key)) return session.get(key) ?? null;
            try { return localStorage.getItem(key); } catch { return null; }
          },
          setItem(key, value) {
            try {
              localStorage.setItem(key, value);
              session.delete(key);
            } catch { session.set(key, value); }
          },
          removeItem(key) {
            try {
              localStorage.removeItem(key);
              session.delete(key);
            } catch { session.set(key, null); }
          },
        };
      }),
      version: 6,
      // После чтения записываем начисление и сброс таймера одной транзакцией.
      onRehydrateStorage: () => state => {
        if (state?.sleepUntil != null && state.sleepUntil <= Date.now()) state.wake();
      },
      migrate: (saved, version) => {
        const old = saved as Partial<Game>;
        if (version >= 1 || !old.settings) return old;
        return {
          ...old,
          settings: {
            ...old.settings,
            sessionLimitMinutes: old.settings.sessionLimitMinutes || 15,
            sleepDurationMinutes: 15,
          },
        };
      },
      // Неполные данные встречаются и без смены версии сохранения.
      merge: (saved, current) => {
        const old = saved as Partial<Game> | undefined;
        if (!old) return current;
        const profiles = Array.isArray(old.profiles) && old.profiles.length
          ? old.profiles.map(child => {
              const restored = restoreCollection({
                ...child,
                ageMode: readAgeMode(child.ageMode),
                ...restoreTree(child),
                ...restoreLock(child),
                withdrewSinceSleep: child.withdrewSinceSleep === true,
                growthNotice: child.growthNotice === true,
                stats: { ...initialStats, ...child.stats },
              });
              return { ...restored, shoppingList: restoreList(restored) };
            })
          : current.profiles;
        const requested = old.active ?? current.active;
        const active = Number.isInteger(requested) && profiles[requested] ? requested : 0;
        const pinned = old.settings?.pinProfileOnDevice === true
          ? profiles.find(p => p.id === (old.settings?.pinnedProfileId ?? profiles[active].id))
          : undefined;
        const invalidSleep = old.sleepUntil != null &&
          (!Number.isFinite(old.sleepUntil) || old.sleepUntil <= 0 || requested !== active);
        return {
          ...current, ...old, profiles, active,
          ...(invalidSleep && switchProfile(profiles, active)),
          settings: {
            ...current.settings, ...old.settings,
            pinProfileOnDevice: !!pinned,
            pinnedProfileId: pinned?.id,
            seasonMode: old.settings && Object.hasOwn(seasons, old.settings.seasonMode)
              ? old.settings.seasonMode : "auto",
            timeOfDayMode: old.settings && Object.hasOwn(lighting, old.settings.timeOfDayMode)
              ? old.settings.timeOfDayMode : "auto",
          },
        };
      },
    },
  ),
);
