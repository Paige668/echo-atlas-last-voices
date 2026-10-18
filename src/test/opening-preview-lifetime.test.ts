import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openingPreviewLifetime } from "@/lib/opening-preview";

beforeEach(() => vi.useFakeTimers());
afterEach(() => { document.body.replaceChildren(); vi.useRealTimers(); vi.restoreAllMocks(); });
function setup() {
  const globe = document.createElement("div");
  const marker = document.createElement("div");
  const card = document.createElement("div");
  card.className = "ea-preview";
  const button = document.createElement("button");
  marker.append(button, card); globe.append(marker); document.body.append(globe);
  const hide = vi.fn();
  const lifetime = openingPreviewLifetime(marker, globe, hide);
  return { globe, marker, card, button, hide, lifetime };
}
describe("Opening-only preview lifetime", () => {
  it("waits exactly 5 seconds from installation at actual show", () => {
    vi.advanceTimersByTime(2000);
    const { hide } = setup();
    vi.advanceTimersByTime(4999); expect(hide).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1); expect(hide).toHaveBeenCalledTimes(1);
  });
  it("pauses on card hover and resumes remaining time instead of a new 5 seconds", () => {
    const { card, hide } = setup();
    vi.advanceTimersByTime(3000); card.dispatchEvent(new Event("pointerenter"));
    vi.advanceTimersByTime(10000); expect(hide).not.toHaveBeenCalled();
    card.dispatchEvent(new Event("pointerleave"));
    vi.advanceTimersByTime(1999); expect(hide).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1); expect(hide).toHaveBeenCalledTimes(1);
  });
  it("keyboard focus pauses without overriding pointer protection", () => {
    const { button, card, hide } = setup();
    vi.advanceTimersByTime(1000); button.focus();
    card.dispatchEvent(new Event("pointerenter")); button.blur();
    vi.advanceTimersByTime(6000); expect(hide).not.toHaveBeenCalled();
    card.dispatchEvent(new Event("pointerleave"));
    vi.advanceTimersByTime(4000); expect(hide).toHaveBeenCalledTimes(1);
  });
  it.each(["pointerover", "focusin"])("Featured Stories %s dismisses immediately", type => {
    const { hide } = setup();
    const story = document.createElement("button"); story.className = "ea-stories-item"; document.body.append(story);
    if (type === "focusin") document.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab" }));
    story.dispatchEvent(new Event(type, { bubbles: true }));
    expect(hide).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(6000); expect(hide).toHaveBeenCalledTimes(1);
  });
  it.each(["pointerdown", "wheel"])("globe %s dismisses immediately", type => {
    const { globe, hide } = setup();
    globe.dispatchEvent(new Event(type, { bubbles: true })); expect(hide).toHaveBeenCalledTimes(1);
  });
  it("card pointerdown does not dismiss, while Escape does", () => {
    const { card, hide } = setup();
    card.dispatchEvent(new Event("pointerdown", { bubbles: true })); expect(hide).not.toHaveBeenCalled();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); expect(hide).toHaveBeenCalledTimes(1);
  });
  it("Opening's programmatic story focus restoration does not dismiss early", () => {
    const { hide } = setup();
    const story = document.createElement("button"); story.className = "ea-stories-item"; document.body.append(story);
    vi.advanceTimersByTime(2800); story.focus(); expect(hide).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2200); expect(hide).toHaveBeenCalledTimes(1);
  });
  it("disposes timers and listeners without dismissing after unmount", () => {
    const { lifetime, globe, card, hide } = setup();
    lifetime.dispose();
    card.dispatchEvent(new Event("pointerleave")); globe.dispatchEvent(new Event("wheel"));
    vi.advanceTimersByTime(10000); expect(hide).not.toHaveBeenCalled(); expect(vi.getTimerCount()).toBe(0);
  });
});