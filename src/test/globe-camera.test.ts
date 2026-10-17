import { describe, expect, it } from "vitest";
import { globeAtmosphereAltitude, globeFitDistance, resizedGlobeDistance } from "@/lib/globe-camera";

const VIEWPORTS = [[1440, 900], [1280, 800], [1058, 640], [390, 844], [375, 667]] as const;

/** Sphere edge (surface + atmosphere shell) as a fraction of the viewport height. */
function projectedEarth(w: number, h: number, mode: "landing" | "exploring") {
  const distance = globeFitDistance(w, h, 50, mode);
  const radius = 100 * (1 + globeAtmosphereAltitude(mode));
  const vertical = 25 * Math.PI / 180;
  return (2 * Math.tan(Math.asin(radius / distance))) / (2 * Math.tan(vertical));
}

describe("responsive perspective globe fitting", () => {
  it.each(VIEWPORTS)("fits the complete Earth at %i × %i", (w, h) => {
    const distance = globeFitDistance(w, h, 50);
    const vertical = 25 * Math.PI / 180;
    const horizontal = Math.atan(Math.tan(vertical) * w / h);
    expect(Math.asin(116 / distance)).toBeLessThan(Math.min(vertical, horizontal));
  });
  it("retains relative user zoom across resizing", () => {
    const oldFit = globeFitDistance(1058, 450, 50);
    const newFit = globeFitDistance(375, 400, 50);
    expect(resizedGlobeDistance(oldFit * 0.8, oldFit, newFit) / newFit).toBeCloseTo(0.8);
  });
  it("keeps the approved landing framing unchanged", () => {
    expect(globeAtmosphereAltitude("landing")).toBeCloseTo(0.16);
    expect(globeFitDistance(1440, 900, 50, "landing")).toBeCloseTo(globeFitDistance(1440, 900, 50));
  });
  it("renders a fuller Earth in Exploring at every viewport", () => {
    for (const [w, h] of VIEWPORTS) {
      expect(projectedEarth(w, h, "exploring")).toBeGreaterThan(projectedEarth(w, h, "landing"));
    }
  });
  it("never crops the Exploring Earth, even on the shortest viewport", () => {
    // 1058 × 450 is shorter than any real window tested; the sphere must still fit.
    expect(projectedEarth(1058, 450, "exploring")).toBeLessThan(1);
    expect(projectedEarth(1058, 640, "exploring")).toBeLessThan(1);
  });
  it("lets the default Exploring Earth carry the frame", () => {
    // The solid sphere (atmosphere shell excluded) must stay the focal point.
    const solid = (w: number, h: number, mode: "landing" | "exploring") => {
      const distance = globeFitDistance(w, h, 50, mode);
      const vertical = 25 * Math.PI / 180;
      const horizontal = Math.atan(Math.tan(vertical) * w / h);
      return Math.tan(Math.asin(100 / distance)) / Math.tan(Math.min(vertical, horizontal));
    };
    expect(solid(1440, 900, "exploring")).toBeGreaterThan(0.7);
    expect(solid(1191, 637, "exploring")).toBeGreaterThan(0.7);
  });
});
