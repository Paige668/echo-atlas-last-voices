export type GlobeSize = { w: number; h: number };

/** Hidden/rotating containers must not destroy the last usable renderer. */
export function retainPositiveSize(previous: GlobeSize, width: number, height: number): GlobeSize {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return previous;
  return previous.w === width && previous.h === height ? previous : { w: width, h: height };
}