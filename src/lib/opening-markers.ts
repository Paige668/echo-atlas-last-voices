/** Decorate existing HTML markers without overriding globe hemisphere visibility. */
export function applyOpeningMarkerState(el: HTMLElement, index: number, count: number | null) {
  if (count === null) {
    delete el.dataset["openingReveal"];
    el.inert = false;
    el.removeAttribute("aria-hidden");
    return;
  }
  const hidden = index >= count;
  el.dataset["openingReveal"] = hidden ? "hidden" : index === 0 ? "kauai" : "visible";
  el.inert = hidden;
  if (hidden) el.setAttribute("aria-hidden", "true");
  else el.removeAttribute("aria-hidden");
}