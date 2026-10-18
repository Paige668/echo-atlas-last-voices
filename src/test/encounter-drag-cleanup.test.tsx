import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SpeciesEncounter } from "@/components/atlas/SpeciesEncounter";
import { SPECIES } from "@/data/species";

const dragEvents = ["pointermove", "pointerup", "pointercancel"];

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

function pointer(target: Element | Window, type: string, clientX = 0) {
  fireEvent(target, new MouseEvent(type, { bubbles: true, button: 0, clientX }));
}

function setup() {
  const species = SPECIES.find(s => s.id === "kauai-oo");
  if (!species) throw new Error("Missing Kauaʻi fixture");
  const rendered = render(<SpeciesEncounter species={species} onClose={() => {}} />);
  fireEvent.click(screen.getByRole("button", { name: "Discover" }));
  const slider = screen.getByRole("slider", { name: "Historical timeline" });
  vi.spyOn(slider, "getBoundingClientRect").mockReturnValue({ left: 0, width: 100 } as DOMRect);
  const add = vi.spyOn(window, "addEventListener");
  const remove = vi.spyOn(window, "removeEventListener");
  const registrations = () => add.mock.calls.filter(([type]) => dragEvents.includes(type));
  const assertRemoved = () => {
    for (const [type, listener] of registrations()) {
      expect(remove.mock.calls.filter(([removedType, removedListener]) => removedType === type && removedListener === listener)).toHaveLength(1);
    }
  };
  return { ...rendered, slider, registrations, assertRemoved, remove };
}

describe("Encounter timeline listener lifecycle", () => {
  it.each(["pointerup", "pointercancel"])("scrubs and removes identical listener references on %s", end => {
    const { slider, registrations, assertRemoved, unmount } = setup();
    pointer(slider, "pointerdown", 0);
    pointer(window, "pointermove", 100);
    expect(slider).toHaveAttribute("aria-valuenow", "5");
    expect(registrations()).toHaveLength(3);
    pointer(window, end);
    assertRemoved();
    pointer(window, "pointermove", 0);
    expect(slider).toHaveAttribute("aria-valuenow", "5");
    unmount();
    assertRemoved();
  });

  it("removes every active drag listener on mid-drag unmount and leaves callbacks inactive", () => {
    const { slider, registrations, assertRemoved, unmount } = setup();
    pointer(slider, "pointerdown", 0);
    pointer(window, "pointermove", 100);
    expect(slider).toHaveAttribute("aria-valuenow", "5");
    expect(registrations()).toHaveLength(3);
    unmount();
    assertRemoved();
    const errors = vi.spyOn(console, "error");
    for (const type of dragEvents) pointer(window, type, 0);
    assertRemoved();
    expect(errors).not.toHaveBeenCalled();
  });

  it("disposes the previous listener set before registering another drag", () => {
    const { slider, registrations, remove, assertRemoved, unmount } = setup();
    pointer(slider, "pointerdown", 0);
    const first = [...registrations()];
    pointer(slider, "pointerdown", 100);
    expect(registrations()).toHaveLength(6);
    for (const [type, listener] of first) expect(remove).toHaveBeenCalledWith(type, listener);
    pointer(window, "pointermove", 0);
    expect(slider).toHaveAttribute("aria-valuenow", "0");
    pointer(window, "pointerup");
    assertRemoved();
    pointer(window, "pointermove", 100);
    expect(slider).toHaveAttribute("aria-valuenow", "0");
    unmount();
    assertRemoved();
  });
});