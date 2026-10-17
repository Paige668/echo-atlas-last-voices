/**
 * Archive Globe Peek: keep the "Back to Archive · XX / 15" control directly
 * below the open preview card, aligned with the card's left edge, separated by
 * a 14px gap, and never clipped by the viewport (8px safety margins on every
 * side). Falls back to above the card when there is no room below. When no
 * card is measured the caller simply does not invoke this, so the control
 * keeps its last position and stays independently reachable after dismissal.
 */
export function placeBackControl(
  btn: HTMLElement,
  card: Pick<DOMRect, "left" | "top" | "bottom">,
  viewportWidth: number,
  viewportHeight: number,
): void {
  const margin = 8;
  const gap = 14;
  const bw = btn.offsetWidth;
  const bh = btn.offsetHeight;
  const maxX = Math.max(margin, viewportWidth - bw - margin);
  const x = Math.min(Math.max(card.left, margin), maxX);
  let y = card.bottom + gap;
  if (y + bh > viewportHeight - margin) y = Math.max(margin, card.top - bh - gap);
  btn.style.left = `${x}px`;
  btn.style.top = `${y}px`;
  btn.style.right = "auto";
  btn.style.bottom = "auto";
}
