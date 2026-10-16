import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OpeningExperience } from "@/components/atlas/OpeningExperience";
import { hasSeenOpening, markOpeningSeen, OPENING_SEEN_KEY } from "@/lib/opening-state";

afterEach(() => { cleanup(); vi.useRealTimers(); localStorage.clear(); });

describe("Opening visit rules", () => {
  it("first visit is unseen", () => { expect(hasSeenOpening(localStorage)).toBe(false); });
  it("only the true string represents a returning visitor", () => {
    localStorage.setItem(OPENING_SEEN_KEY, "false");
    expect(hasSeenOpening(localStorage)).toBe(false);
    localStorage.setItem(OPENING_SEEN_KEY, "true");
    expect(hasSeenOpening(localStorage)).toBe(true);
  });
  it("completion writes only ea_opening_seen and preserves remembrance", () => {
    localStorage.setItem("ea_remembrance_kauai-oo", "true");
    markOpeningSeen(localStorage);
    expect(localStorage.getItem("ea_opening_seen")).toBe("true");
    expect(localStorage.getItem("ea_remembrance_kauai-oo")).toBe("true");
    expect(localStorage.length).toBe(2);
  });
  it("storage failure cannot block completion", () => {
    const storage = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } };
    expect(hasSeenOpening(storage)).toBe(false);
    expect(() => markOpeningSeen(storage)).not.toThrow();
  });
});

describe("Opening progression rules", () => {
  it("invitation never auto-advances", () => {
    vi.useFakeTimers();
    const complete = vi.fn();
    render(<OpeningExperience onComplete={complete} />);
    act(() => vi.advanceTimersByTime(60000));
    expect(complete).not.toHaveBeenCalled();
  });
  it("Listen neither marks seen nor completes on a recording-duration estimate", () => {
    vi.useFakeTimers();
    const complete = vi.fn();
    render(<OpeningExperience onComplete={complete} />);
    fireEvent.click(screen.getByRole("button", { name: "Listen", exact: true }));
    act(() => vi.advanceTimersByTime(60000));
    expect(complete).not.toHaveBeenCalled();
    expect(localStorage.getItem("ea_opening_seen")).toBeNull();
  });
  it("Continue advances silence after 1250ms and completes revelation after 2000ms", () => {
    vi.useFakeTimers();
    const complete = vi.fn();
    render(<OpeningExperience onComplete={complete} />);
    fireEvent.click(screen.getByRole("button", { name: "Listen", exact: true }));
    fireEvent.click(screen.getByRole("button", { name: "Continue", exact: true }));
    act(() => vi.advanceTimersByTime(1250));
    expect(complete).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1999));
    expect(complete).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(complete).toHaveBeenCalledTimes(1);
  });
  it("silent path reaches the same completion without listening", () => {
    vi.useFakeTimers();
    const complete = vi.fn();
    render(<OpeningExperience onComplete={complete} />);
    fireEvent.click(screen.getByRole("button", { name: "Explore without sound" }));
    act(() => vi.advanceTimersByTime(1250));
    act(() => vi.advanceTimersByTime(2000));
    expect(complete).toHaveBeenCalledTimes(1);
  });
  it("Escape skips immediately and unmount cancels pending timers", () => {
    vi.useFakeTimers();
    const complete = vi.fn();
    const { unmount } = render(<OpeningExperience onComplete={complete} />);
    fireEvent.click(screen.getByRole("button", { name: "Explore without sound" }));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(complete).toHaveBeenCalledTimes(1);
    unmount();
    act(() => vi.advanceTimersByTime(10000));
    expect(complete).toHaveBeenCalledTimes(1);
  });
});