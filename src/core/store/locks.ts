import type { ChildProfile } from "../data/types";

export const pictures = {
  "🍎": "Яблоко", "⭐": "Звёздочка", "🎈": "Шарик",
  "🚗": "Машинка", "🌸": "Цветок", "🦋": "Бабочка",
};

export function validPin(pin: unknown): pin is string[] {
  return Array.isArray(pin) && pin.length === 3 &&
    Array.from(pin).every(icon => typeof icon === "string" && Object.hasOwn(pictures, icon));
}

export function restoreLock({ lockMode, picturePin }: ChildProfile): Pick<ChildProfile, "lockMode" | "picturePin"> {
  if (lockMode === "picture" && validPin(picturePin)) return { lockMode, picturePin };
  // Повреждённый код может заменить родитель. Старые профили остаются открытыми.
  return { lockMode: lockMode == null || lockMode === "none" ? "none" : "parent", picturePin: undefined };
}

export function canEnter(child: ChildProfile, proof?: string[] | "parent") {
  if (child.lockMode === "none") return true;
  if (child.lockMode === "parent") return proof === "parent";
  return validPin(proof) && validPin(child.picturePin) &&
    proof.every((icon, index) => icon === child.picturePin?.[index]);
}
