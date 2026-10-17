export const OPENING_SEEN_KEY = "ea_opening_seen";
// Silence scene: 1.6s text rise + ~1.5s fully readable hold before the fade.
export const OPENING_SILENCE_MS = 3100;
// Revelation scene: the heading rises over 1.6s, but the credits block
// (.ea-opening-beat-late) rises 0.85s later over 1.6s — so the last line and
// every credit is fully visible only at 2450ms after the scene begins.
export const OPENING_REVELATION_VISIBLE_MS = 2450;
// The revelation carries more information and must not flash by: it holds for
// 2.5s of fully readable time measured from that moment, then exits.
export const OPENING_REVELATION_MS = OPENING_REVELATION_VISIBLE_MS + 2500;
// Preserve the former user-controlled Voice title's rise + readable hold.
export const OPENING_VOICE_MS = 3100;
export const OPENING_BIRD_MS = 2400;
export const OPENING_KAUAI_PAUSE_MS = 500;
export const OPENING_MARKER_INTERVAL_MS = 200;
export const OPENING_JOURNEY_MS = 5900;

/** Canonical data index, not extinction-year order. Null is normal exploration. */
export function openingMarkerCount(elapsed: number, total: number): number {
  if (elapsed < OPENING_BIRD_MS) return 0;
  if (elapsed < OPENING_BIRD_MS + OPENING_KAUAI_PAUSE_MS) return Math.min(1, total);
  return Math.min(total, 2 + Math.floor((elapsed - OPENING_BIRD_MS - OPENING_KAUAI_PAUSE_MS) / OPENING_MARKER_INTERVAL_MS));
}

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