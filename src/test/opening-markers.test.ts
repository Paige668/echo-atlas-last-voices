import { describe, expect, it } from "vitest";
import { OPENING_BIRD_APPEAR_MS, OPENING_BIRD_FLIGHT_MS, OPENING_BIRD_DISSOLVE_MS, OPENING_BIRD_MS, OPENING_JOURNEY_MS, OPENING_MARKER_INTERVAL_MS, openingMarkerCount } from "@/lib/opening-state";
import { applyOpeningMarkerState } from "@/lib/opening-markers";
import { SPECIES } from "@/data/species";
import { ARCHIVE_TRACES } from "@/data/archiveTraces";

describe("Opening marker reveal rules", () => {
  it("gently appears for 3000ms, flies for 2500ms and dissolves for 500ms before illumination", () => {
    expect(OPENING_BIRD_APPEAR_MS).toBe(3000);
    expect(OPENING_BIRD_FLIGHT_MS).toBe(2500);
    expect(OPENING_BIRD_DISSOLVE_MS).toBe(500);
    expect(OPENING_BIRD_MS).toBe(6000);
    expect(openingMarkerCount(OPENING_BIRD_MS - 1, 15)).toBe(0);
    expect(openingMarkerCount(OPENING_BIRD_MS, 15)).toBe(1);
  });
  it("preserves the final marker fade buffer before restoring interaction", () => {
    expect(OPENING_JOURNEY_MS).toBe(9330);
    expect(openingMarkerCount(8840, 15)).toBe(15);
    expect(OPENING_JOURNEY_MS - 8840).toBe(490);
  });
  it("reveals Kauai alone for 500ms after the bird arrives", () => {
    expect(openingMarkerCount(5999, 15)).toBe(0);
    expect(openingMarkerCount(6000, 15)).toBe(1);
    expect(openingMarkerCount(6499, 15)).toBe(1);
    expect(openingMarkerCount(6500, 15)).toBe(2);
  });
  it("reveals the remaining fourteen at a faster 180ms interval in canonical order", () => {
    expect(OPENING_MARKER_INTERVAL_MS).toBe(180);
    const markers = [...SPECIES, ...ARCHIVE_TRACES];
    expect(markers).toHaveLength(15);
    expect(markers[0]?.id).toBe("kauai-oo");
    for (let index = 1; index < 15; index++) {
      const time = 6500 + (index - 1) * 180;
      expect(openingMarkerCount(time - 1, markers.length)).toBe(index);
      expect(openingMarkerCount(time, markers.length)).toBe(index + 1);
    }
    expect(openingMarkerCount(8840, 15)).toBe(15);
  });
  it("gates hidden markers and restores normal hemisphere ownership on completion or skip", () => {
    const el = document.createElement("div");
    el.style.opacity = "0";
    el.style.pointerEvents = "none";
    applyOpeningMarkerState(el, 2, 1);
    expect(el.inert).toBe(true);
    expect(el.getAttribute("aria-hidden")).toBe("true");
    expect(el.dataset["openingReveal"]).toBe("hidden");
    applyOpeningMarkerState(el, 2, 3);
    expect(el.inert).toBe(false);
    expect(el.dataset["openingReveal"]).toBe("visible");
    applyOpeningMarkerState(el, 2, null);
    expect(el.dataset["openingReveal"]).toBeUndefined();
    expect(el.hasAttribute("aria-hidden")).toBe(false);
    expect(el.style.opacity).toBe("0");
    expect(el.style.pointerEvents).toBe("none");
  });
});