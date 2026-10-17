import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OpeningExperience } from "@/components/atlas/OpeningExperience";
import { AtlasHome } from "@/components/atlas/AtlasHome";
import { hasSeenOpening, markOpeningSeen, OPENING_SEEN_KEY } from "@/lib/opening-state";

afterEach(() => { cleanup(); vi.useRealTimers(); localStorage.clear(); });

function renderOpening() {
  const complete = vi.fn();
  const fading = vi.fn();
  const exitToLanding = vi.fn();
  render(<OpeningExperience onComplete={complete} onFading={fading} onExitToLanding={exitToLanding} />);
  return { complete, fading, exitToLanding };
}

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
    const { complete, fading } = renderOpening();
    act(() => vi.advanceTimersByTime(60000));
    expect(complete).not.toHaveBeenCalled();
    expect(fading).not.toHaveBeenCalled();
  });
  it("the Voice scene is a visual interlude: no playback, no auto-advance, Continue leads on", () => {
    vi.useFakeTimers();
    const { complete, fading } = renderOpening();
    fireEvent.click(screen.getByRole("button", { name: /^Listen$/ }));
    expect(screen.getByText("A single voice, calling into the dark.")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(60000));
    expect(complete).not.toHaveBeenCalled();
    expect(fading).not.toHaveBeenCalled();
    expect(document.querySelector("iframe, audio, video")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByText("No other voice answered.")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(3100));
    act(() => vi.advanceTimersByTime(3400));
    expect(fading).toHaveBeenCalledTimes(1);
  });
  it("the old unavailable-audio title screen is gone", () => {
    vi.useFakeTimers();
    renderOpening();
    fireEvent.click(screen.getByRole("button", { name: /^Listen$/ }));
    expect(screen.queryByText("Audio is not available here yet.")).toBeNull();
  });
  it("the original archive remains available at revelation without embedded media", () => {
    vi.useFakeTimers();
    renderOpening();
    fireEvent.click(screen.getByRole("button", { name: /^Listen$/ }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    act(() => vi.advanceTimersByTime(3100));
    const link = screen.getByRole("link", { name: /Cornell Macaulay Library/ });
    expect(link).toHaveAttribute("href", "https://macaulaylibrary.org/asset/228099");
    expect(document.querySelector("iframe, audio, video")).toBeNull();
  });
  it("Explore without sound exits the Opening immediately without starting the narrative", () => {
    vi.useFakeTimers();
    const { complete, fading, exitToLanding } = renderOpening();
    fireEvent.click(screen.getByRole("button", { name: "Explore without sound" }));
    expect(exitToLanding).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("No other voice answered.")).toBeNull();
    act(() => vi.advanceTimersByTime(60000));
    expect(fading).not.toHaveBeenCalled();
    expect(complete).not.toHaveBeenCalled();
  });
  it("the fade begins only after both timed beats", () => {
    vi.useFakeTimers();
    const { complete, fading } = renderOpening();
    fireEvent.click(screen.getByRole("button", { name: /^Listen$/ }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    act(() => vi.advanceTimersByTime(3100));
    expect(fading).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(3399));
    expect(fading).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(fading).toHaveBeenCalledTimes(1);
    // Completion waits for the crossfade transition to end, not a timer.
    expect(complete).not.toHaveBeenCalled();
  });
  it("completion fires when the overlay fade transition ends", () => {
    vi.useFakeTimers();
    const { complete } = renderOpening();
    fireEvent.click(screen.getByRole("button", { name: /^Listen$/ }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    act(() => vi.advanceTimersByTime(3100));
    act(() => vi.advanceTimersByTime(3400));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("data-fading", "true");
    fireEvent.transitionEnd(dialog, { propertyName: "opacity" });
    expect(complete).toHaveBeenCalledTimes(1);
  });
  it("a missing fade event cannot block completion or complete it twice", () => {
    vi.useFakeTimers();
    const { complete } = renderOpening();
    fireEvent.click(screen.getByRole("button", { name: /^Listen$/ }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    act(() => vi.advanceTimersByTime(3100));
    act(() => vi.advanceTimersByTime(3400));
    act(() => vi.advanceTimersByTime(1600));
    expect(complete).toHaveBeenCalledTimes(1);
    fireEvent.transitionEnd(screen.getByRole("dialog"), { propertyName: "opacity" });
    expect(complete).toHaveBeenCalledTimes(1);
  });
  it("Escape skips immediately and unmount cancels pending timers", () => {
    vi.useFakeTimers();
    const complete = vi.fn();
    const { unmount } = render(<OpeningExperience onComplete={complete} onFading={vi.fn()} onExitToLanding={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /^Listen$/ }));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(complete).toHaveBeenCalledTimes(1);
    unmount();
    act(() => vi.advanceTimersByTime(10000));
    expect(complete).toHaveBeenCalledTimes(1);
  });
});

describe("Replay Opening", () => {
  it("returning visitor sees the homepage; Replay Opening restarts the invitation", async () => {
    localStorage.setItem(OPENING_SEEN_KEY, "true");
    render(<AtlasHome />);
    expect(await screen.findByText("The Last Voices")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Replay Opening" }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Some voices are never heard again.")).toBeInTheDocument();
  });
  it("repeated replay works in one session; skip returns to exploration; remembrance intact", async () => {
    localStorage.setItem(OPENING_SEEN_KEY, "true");
    localStorage.setItem("ea_remembrance_kauai-oo", "true");
    render(<AtlasHome />);
    fireEvent.click(await screen.findByRole("button", { name: "Replay Opening" }));
    fireEvent.click(await screen.findByRole("button", { name: "Skip Opening" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    // Second replay without any refresh.
    fireEvent.click(await screen.findByRole("button", { name: "Replay Opening" }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(localStorage.getItem("ea_remembrance_kauai-oo")).toBe("true");
    expect(localStorage.getItem(OPENING_SEEN_KEY)).toBe("true");
  });
});
