import { describe, expect, it } from "vitest";
import { openingMarkerCount } from "@/lib/opening-state";
import { applyOpeningMarkerState } from "@/lib/opening-markers";
import { SPECIES } from "@/data/species";
import { ARCHIVE_TRACES } from "@/data/archiveTraces";

describe("Opening marker reveal rules", () => {
  it("reveals Kauai alone for 500ms after the bird arrives", () => {
    expect(openingMarkerCount(2399, 15)).toBe(0);
    expect(openingMarkerCount(2400, 15)).toBe(1);
    expect(openingMarkerCount(2899, 15)).toBe(1);
    expect(openingMarkerCount(2900, 15)).toBe(2);
  });
  it("reveals the remaining fourteen at 200ms intervals in canonical order", () => {
    const markers = [...SPECIES, ...ARCHIVE_TRACES];
    expect(markers).toHaveLength(15);
    expect(markers[0]?.id).toBe("kauai-oo");
    for (let index = 1; index < 15; index++) {
      const time = 2900 + (index - 1) * 200;
      expect(openingMarkerCount(time - 1, markers.length)).toBe(index);
      expect(openingMarkerCount(time, markers.length)).toBe(index + 1);
    }
    expect(openingMarkerCount(5900, 15)).toBe(15);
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