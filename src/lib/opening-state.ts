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
export const OPENING_BIRD_APPEAR_MS = 3000;
export const OPENING_BIRD_FLIGHT_MS = 2500;
export const OPENING_BIRD_DISSOLVE_MS = 500;
export const OPENING_BIRD_MS = OPENING_BIRD_APPEAR_MS + OPENING_BIRD_FLIGHT_MS + OPENING_BIRD_DISSOLVE_MS;
// The slogan starts with appearance, holds through arrival and exits during
// the existing dissolve; it never extends the bird or preview handoff.
export const OPENING_SLOGAN_ENTER_MS = 800;
export const OPENING_SLOGAN_EXIT_START_MS = OPENING_BIRD_APPEAR_MS + OPENING_BIRD_FLIGHT_MS;
export const OPENING_SLOGAN_FADE_MS = OPENING_BIRD_DISSOLVE_MS;
export const OPENING_KAUAI_PAUSE_MS = 500;
// Faster post-Kauaʻi cadence: still staggered and readable, but noticeably quicker.
export const OPENING_MARKER_INTERVAL_MS = 180;
// Last marker arrives at 8840ms; preserve the existing fade completion buffer.
export const OPENING_JOURNEY_MS = OPENING_BIRD_MS + OPENING_KAUAI_PAUSE_MS + 13 * OPENING_MARKER_INTERVAL_MS + 490;

/** Recheck wall-clock deadlines when a suspended document becomes active again. */
export function onOpeningResume(check: () => void): () => void {
  const visible = () => { if (document.visibilityState === "visible") check(); };
  document.addEventListener("visibilitychange", visible);
  window.addEventListener("pageshow", check);
  return () => {
    document.removeEventListener("visibilitychange", visible);
    window.removeEventListener("pageshow", check);
  };
}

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