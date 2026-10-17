import { describe, expect, it } from "vitest";
import { globeFitDistance, resizedGlobeDistance } from "@/lib/globe-camera";

describe("responsive perspective globe fitting", () => {
  it.each([[1440, 900], [1280, 800], [1058, 640], [390, 844], [375, 667]])("fits the complete Earth at %i × %i", (w, h) => {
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
});