import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SpeciesEncounter } from "@/components/atlas/SpeciesEncounter";
import { SPECIES } from "@/data/species";

afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

it("retains selected Cornell fallback after iframe load and updates waiting status after 8s", () => {
  vi.useFakeTimers();
  vi.stubGlobal("ResizeObserver", class {
    constructor(private callback: (entries: { contentRect: { width: number; height: number } }[]) => void) {}
    observe() { this.callback([{ contentRect: { width: 640, height: 570 } }]); }
    disconnect() {}
  });
  const species = SPECIES.find(s => s.id === "kauai-oo");
  if (!species) throw new Error("Missing Kauaʻi");
  const { container, unmount } = render(<SpeciesEncounter species={species} onClose={vi.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: "Discover" }));
  for (const [year, id] of [["1975", "610609416"], ["1986", "228099"], ["2013", "471766"]]) {
    fireEvent.click(screen.getByRole("button", { name: `Explore the year ${year}` }));
    const frame = container.querySelector("iframe");
    if (!frame) throw new Error("Missing official embed");
    expect(frame.getAttribute("src")).toBe(`https://macaulaylibrary.org/asset/${id}/embed`);
    const fallback = screen.getByRole("link", { name: /Open at Cornell/ });
    expect(fallback.getAttribute("href")).toBe(`https://macaulaylibrary.org/asset/${id}`);
    fireEvent.load(frame);
    expect(screen.getByRole("status")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(7999));
    expect(screen.getByRole("status").textContent).toContain("Connecting");
    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByRole("status").textContent).toContain("may take a moment");
    expect(fallback).toBeInTheDocument();
  }
  fireEvent.click(screen.getByRole("button", { name: "Explore the year 1987" }));
  expect(container.querySelector("iframe")).toBeNull();
  expect(screen.queryByRole("link", { name: /Open at Cornell/ })).toBeNull();
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});