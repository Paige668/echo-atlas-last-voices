import { KAUAI_TIMELINE, TIMELINE_DEFAULT, type TimelineEvent } from "./kauaiTimeline";
import { THYLACINE_TIMELINE } from "./thylacineTimeline";
import { GEORGE_TIMELINE } from "./georgeTimeline";

/** Per-species Discover timelines, keyed by species id. */
export const SPECIES_TIMELINES: Record<string, { events: TimelineEvent[]; defaultIndex: number }> = {
  "kauai-oo": { events: KAUAI_TIMELINE, defaultIndex: TIMELINE_DEFAULT },
  thylacine: { events: THYLACINE_TIMELINE, defaultIndex: 0 },
  "lonesome-george": { events: GEORGE_TIMELINE, defaultIndex: 1 },
};

export function timelineFor(id: string) {
  const t = SPECIES_TIMELINES[id];
  if (!t || !t.events.length) return null;
  return { events: t.events, defaultIndex: Math.min(Math.max(0, t.defaultIndex), t.events.length - 1) };
}
