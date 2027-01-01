import type { SeasonMode, TimeOfDayMode } from "./room";
import type { DreamId, ExpenseId, Extra } from "./catalog";
import type { Sticker } from "../store/collection";
import type { Ornament } from "../economy/tree";
import type { ShoppingList } from "../economy/shopping";

export type TreeDecoration = Ornament | "branchStar";

export const ageLabels = {
  toddler: "Малыш (2–3 года)",
  junior: "Младший (4–5 лет)",
  senior: "Старший (5–6+ лет)",
} as const;
export type AgeMode = keyof typeof ageLabels;

export function readAgeMode(value: unknown): AgeMode {
  return value === "toddler" || value === "senior" ? value : "junior";
}
export type CoinDenomination = 1 | 2 | 5;
export type ItemCategory = "need" | "want" | "dream";

export interface WalletCoins {
  1: number;
  2: number;
  5: number;
}

export type LockMode = "none" | "picture" | "parent";

export interface ChildProfile {
  lockMode: LockMode;
  picturePin?: string[];
  id: string;
  name: string;
  avatarId: string;
  ageMode: AgeMode;
  wallet: WalletCoins;
  pendingBonus?: WalletCoins;
  piggyBank: WalletCoins;
  shoppingList: ShoppingList;
  withdrewSinceSleep: boolean;
  growthNotice: boolean;
  selectedDreamId: DreamId | null;
  treeLevel: number;
  treeDecorations: TreeDecoration[];
  completedDreams: DreamId[];
  pendingStories?: number;
  lastStory?: number;
  emergency?: ExpenseId | null;
  lastEmergencyDay?: number;
  ownedItems: string[];
  equipped: Extra[];
  stickers: Sticker[];
  satiety: 0 | 1 | 2 | 3;
  mood: "happy" | "neutral" | "hungry" | "sleepy" | "sleeping" | "surprised";
  dayCount: number;
  actionsToday: number;
  stats: {
    choresCompleted: number;
    needsBought: number;
    wantsBought: number;
    coinsSavedTotal: number;
    emergencyHandled: number;
  };
}

export interface AppSettings {
  pinProfileOnDevice: boolean;
  pinnedProfileId?: string;
  seasonMode: SeasonMode;
  timeOfDayMode: TimeOfDayMode;
  musicEnabled: boolean;
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  sessionLimitMinutes: number;
  sleepDurationMinutes: number;
}
