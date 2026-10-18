export const OPENING_PREVIEW_HOLD_MS = 5000;

/** Owns only an Opening preview's temporary listeners and remaining-time clock. */
export function openingPreviewLifetime(
  marker: HTMLElement,
  globe: HTMLElement,
  dismiss: () => void,
  controls?: { addEventListener: (type: "start", callback: () => void) => void; removeEventListener: (type: "start", callback: () => void) => void },
) {
  let remaining = OPENING_PREVIEW_HOLD_MS;
  let deadline = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;
  let hovering = false;
  let keyboardIntent = false;
  let focused = marker.contains(document.activeElement);
  const card = marker.querySelector<HTMLElement>(".ea-preview");
  const clear = () => { if (timer !== undefined) clearTimeout(timer); timer = undefined; };
  const dispose = () => {
    stopped = true;
    clear();
    card?.removeEventListener("pointerenter", enter);
    card?.removeEventListener("pointerleave", leave);
    marker.removeEventListener("focusin", focusIn);
    marker.removeEventListener("focusout", focusOut);
    document.removeEventListener("pointerdown", outside, true);
    document.removeEventListener("keydown", key, true);
    document.removeEventListener("pointerover", story, true);
    document.removeEventListener("focusin", story, true);
    globe.removeEventListener("wheel", finish, true);
    controls?.removeEventListener("start", finish);
  };
  const finish = () => { if (stopped) return; dispose(); dismiss(); };
  const schedule = () => {
    if (stopped || hovering || focused || timer !== undefined) return;
    deadline = Date.now() + remaining;
    timer = setTimeout(finish, remaining);
  };
  const pause = () => {
    if (timer !== undefined) remaining = Math.max(0, deadline - Date.now());
    clear();
  };
  const enter = () => { hovering = true; pause(); };
  const leave = () => { hovering = false; schedule(); };
  const focusIn = () => { focused = true; pause(); };
  const focusOut = (event: FocusEvent) => {
    if (event.relatedTarget instanceof Node && marker.contains(event.relatedTarget)) return;
    focused = false; schedule();
  };
  const outside = (event: Event) => { keyboardIntent = false; if (!(event.target instanceof Node) || !marker.contains(event.target)) finish(); };
  const key = (event: KeyboardEvent) => {
    if (event.key === "Escape") finish();
    if (event.key === "Tab" || event.key.startsWith("Arrow")) keyboardIntent = true;
  };
  // Opening restores focus to the first story programmatically: that is not
  // visitor intent and must not shorten the card's reading time.
  const story = (event: Event) => {
    if (event.type === "focusin" && !keyboardIntent) return;
    if (event.target instanceof Element && event.target.closest(".ea-stories-item")) finish();
  };
  card?.addEventListener("pointerenter", enter);
  card?.addEventListener("pointerleave", leave);
  marker.addEventListener("focusin", focusIn);
  marker.addEventListener("focusout", focusOut);
  document.addEventListener("pointerdown", outside, true);
  document.addEventListener("keydown", key, true);
  document.addEventListener("pointerover", story, true);
  document.addEventListener("focusin", story, true);
  globe.addEventListener("wheel", finish, { capture: true, passive: true });
  controls?.addEventListener("start", finish);
  schedule();
  return { dispose, dismiss: finish };
}