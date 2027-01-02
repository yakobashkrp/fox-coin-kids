export const piggyNotes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5] as const;

export function createPiggyMelody() {
  let last = -Infinity;
  let step = 0;
  return (nowMs: number, deposit = true) => {
    if (nowMs - last < 80) return null;
    if (nowMs - last >= 1800) step = 0;
    last = nowMs;
    const frequency = piggyNotes[step];
    if (deposit) step = Math.min(step + 1, piggyNotes.length - 1);
    return frequency;
  };
}
