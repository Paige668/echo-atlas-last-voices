export const OPENING_SEEN_KEY = "ea_opening_seen";
// Silence scene: 1.6s text rise + ~2.0s fully readable hold before the fade.
export const OPENING_SILENCE_MS = 3600;
export const OPENING_REVELATION_MS = 2000;

type OpeningStorage = Pick<Storage, "getItem" | "setItem">;

export function hasSeenOpening(storage: OpeningStorage): boolean {
  try {
    return storage.getItem(OPENING_SEEN_KEY) === "true";
  } catch {
    return false;
  }
}

export function markOpeningSeen(storage: OpeningStorage): void {
  try {
    storage.setItem(OPENING_SEEN_KEY, "true");
  } catch {
    // Exploration still works when storage is blocked.
  }
}