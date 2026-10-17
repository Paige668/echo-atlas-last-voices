export type GlobeFitMode = "landing" | "exploring";

/**
 * Filling factor plus the radius that must stay inside the canvas.
 * The landing composition is manually approved and keeps its original framing;
 * Exploring uses a fuller sphere so the Earth carries more visual presence.
 * `clearance` always matches the atmosphere shell, so the glow is never cropped.
 */
const FIT: Record<GlobeFitMode, { fill: number; clearance: number }> = {
  landing: { fill: 0.88, clearance: 116 },
  // Exploring carries a clearly fuller Earth: the shell still lands inside the
  // frame (fill < 1), so the atmosphere glow is never cropped.
  exploring: { fill: 0.98, clearance: 130 },
};

/** Fit a radius-100 sphere, including atmosphere clearance, inside a perspective canvas. */
export function globeFitDistance(width: number, height: number, fov: number, mode: GlobeFitMode = "landing"): number {
  const vertical = fov * Math.PI / 360;
  const horizontal = Math.atan(Math.tan(vertical) * width / height);
  const { fill, clearance } = FIT[mode];
  return clearance / Math.sin(Math.min(vertical, horizontal) * fill);
}

/** Atmosphere altitude matching a mode's clearance (globe radius is 100). */
export function globeAtmosphereAltitude(mode: GlobeFitMode): number {
  return FIT[mode].clearance / 100 - 1;
}

export function resizedGlobeDistance(distance: number, oldFit: number, newFit: number): number {
  return distance * newFit / oldFit;
}
