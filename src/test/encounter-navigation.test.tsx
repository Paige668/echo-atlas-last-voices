import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SpeciesEncounter } from "@/components/atlas/SpeciesEncounter";
import { SPECIES } from "@/data/species";

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); localStorage.clear(); });

describe.each(["kauai-oo", "thylacine", "lonesome-george"])("Encounter navigation: %s", id => {
  function setup() {
    const species = SPECIES.find(s => s.id === id);
    if (!species) throw new Error(`Missing species ${id}`);
    const close = vi.fn();
    render(<SpeciesEncounter species={species} onClose={close} />);
    const dialog = screen.getByRole("dialog");
    const nav = within(screen.getByRole("navigation", { name: "Species sections" }));
    return { species, close, dialog, nav };
  }

  it("returns from Remember to the same species' original media and navigation without closing", () => {
    const { species, close, dialog, nav } = setup();
    const originalMedia = dialog.querySelector(".ea-player");
    fireEvent.click(nav.getByRole("button", { name: "Remember" }));
    fireEvent.click(screen.getByRole("button", { name: "Back to exhibit" }));
    expect(screen.getByRole("dialog", { name: species.commonName })).toBe(dialog);
    expect(dialog.querySelector(".ea-player")).toBe(originalMedia);
    expect(originalMedia?.closest("[inert]")).toBeNull();
    expect(nav.getByRole("button", { name: "Remember" })).toHaveAttribute("aria-pressed", "false");
    expect(nav.getByRole("button", { name: "Discover" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByRole("button", { name: "Back to exhibit" })).toBeNull();
    expect(close).not.toHaveBeenCalled();
  });

  it("retains the species' saved flower after returning and reopening Remember", () => {
    const { species, nav } = setup();
    fireEvent.click(nav.getByRole("button", { name: "Remember" }));
    fireEvent.click(screen.getByRole("button", { name: `Leave a flower in remembrance of the ${species.commonName}` }));
    fireEvent.click(screen.getByRole("button", { name: "Back to exhibit" }));
    fireEvent.click(nav.getByRole("button", { name: "Remember" }));
    expect(localStorage.getItem(`echo-atlas:remembered:${id}`)).toBe("1");
    expect(screen.getByRole("button", { name: `A flower left in remembrance of the ${species.commonName}` })).toBeDisabled();
  });

  it("restores the species panel even if it was dismissed before Remember", () => {
    const { nav } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Hide details card" }));
    fireEvent.click(nav.getByRole("button", { name: "Remember" }));
    fireEvent.click(screen.getByRole("button", { name: "Back to exhibit" }));
    expect(screen.getByRole("complementary", { name: "Species context" })).not.toHaveAttribute("inert");
    expect(screen.queryByRole("button", { name: "Show details" })).toBeNull();
  });

  it("preserves Discover, credits, layered Escape and the top-level X", () => {
    const { close, dialog, nav } = setup();
    fireEvent.click(nav.getByRole("button", { name: "Discover" }));
    expect(screen.getByRole("slider", { name: "Historical timeline" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Back to exhibit" }));
    fireEvent.click(screen.getByRole("button", { name: "Sources & credits" }));
    fireEvent.click(screen.getByRole("button", { name: "Back to exhibit" }));
    fireEvent.click(nav.getByRole("button", { name: "Remember" }));
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("button", { name: "Back to exhibit" })).toBeNull();
    expect(close).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBe(dialog);
    fireEvent.click(screen.getByRole("button", { name: "Return to Earth" }));
    expect(close).toHaveBeenCalledTimes(1);
  });
  it("mobile navigation works immediately without waiting for media readiness", () => {
    vi.spyOn(window, "matchMedia").mockImplementation(query => ({ matches: query.includes("max-width"), addEventListener: vi.fn(), removeEventListener: vi.fn() } as unknown as MediaQueryList));
    const { close, nav } = setup();
    fireEvent.click(nav.getByRole("button", { name: "Remember" }));
    fireEvent.click(screen.getByRole("button", { name: "Back to exhibit" }));
    fireEvent.click(screen.getByRole("button", { name: "Return to Earth" }));
    expect(close).toHaveBeenCalledTimes(1);
  });
});