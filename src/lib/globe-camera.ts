/** Fit a radius-100 sphere, including atmosphere clearance, inside a perspective canvas. */
export function globeFitDistance(width: number, height: number, fov: number): number {
  const vertical = fov * Math.PI / 360;
  const horizontal = Math.atan(Math.tan(vertical) * width / height);
  return 116 / Math.sin(Math.min(vertical, horizontal) * 0.88);
}

export function resizedGlobeDistance(distance: number, oldFit: number, newFit: number): number {
  return distance * newFit / oldFit;
}