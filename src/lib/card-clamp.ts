/** Pixel shift that keeps a floating card inside the viewport with a safe margin. */
export function edgeClampShift(start: number, end: number, viewport: number, margin = 8): number {
  if (start < margin) return margin - start;
  if (end > viewport - margin) return viewport - margin - end;
  return 0;
}
