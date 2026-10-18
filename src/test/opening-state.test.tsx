import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OpeningExperience } from "@/components/atlas/OpeningExperience";
import { AtlasHome } from "@/components/atlas/AtlasHome";
import { hasSeenOpening, markOpeningSeen, OPENING_JOURNEY_MS, OPENING_REVELATION_VISIBLE_MS, OPENING_SILENCE_MS, OPENING_SEEN_KEY, OPENING_BIRD_APPEAR_MS, OPENING_BIRD_FLIGHT_MS, OPENING_BIRD_MS, OPENING_SLOGAN_ENTER_MS, OPENING_SLOGAN_EXIT_START_MS, OPENING_SLOGAN_FADE_MS } from "@/lib/opening-state";

afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); localStorage.clear(); });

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
  it("starts the slogan entrance with appearance and completes it before flight", () => {
    expect(OPENING_SLOGAN_ENTER_MS).toBe(800);
    expect(OPENING_SLOGAN_ENTER_MS).toBeLessThan(OPENING_BIRD_APPEAR_MS);
  });
  it("keeps the slogan through arrival without changing bird speed", () => {
    expect(OPENING_BIRD_APPEAR_MS).toBe(3000);
    expect(OPENING_BIRD_FLIGHT_MS).toBe(2500);
    expect(OPENING_SLOGAN_EXIT_START_MS).toBe(5500);
    expect(OPENING_SLOGAN_EXIT_START_MS).toBe(OPENING_BIRD_APPEAR_MS + OPENING_BIRD_FLIGHT_MS);
  });
  it("finishes the slogan fade during the existing dissolve before preview handoff", () => {
    expect(OPENING_SLOGAN_FADE_MS).toBe(500);
    expect(OPENING_SLOGAN_EXIT_START_MS + OPENING_SLOGAN_FADE_MS).toBe(OPENING_BIRD_MS);
    expect(OPENING_SLOGAN_EXIT_START_MS + OPENING_SLOGAN_FADE_MS).toBeLessThan(OPENING_JOURNEY_MS);
  });
  it("reduced motion preserves narrative beats but reveals all markers immediately at handoff", () => {
    vi.useFakeTimers();
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    const complete = vi.fn();
    const reveal = vi.fn();
    render(<OpeningExperience onComplete={complete} onFading={vi.fn()} onExitToLanding={vi.fn()} onMarkerReveal={reveal} />);
    fireEvent.click(screen.getByRole("button", { name: "Begin the Story" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue the Story" }));
    act(() => vi.advanceTimersByTime(3100));
    expect(complete).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(OPENING_REVELATION_VISIBLE_MS + 2500));
    expect(reveal).toHaveBeenCalledWith(15);
    act(() => vi.advanceTimersByTime(1));
    expect(complete).toHaveBeenCalledTimes(1);
  });
  it("invitation waits indefinitely for a user choice", () => {
    vi.useFakeTimers();
    const { complete, fading } = renderOpening();
    act(() => vi.advanceTimersByTime(60000));
    expect(complete).not.toHaveBeenCalled();
    expect(fading).not.toHaveBeenCalled();
  });
  it("Voice waits for continuation after offering the official external recording", () => {
    vi.useFakeTimers();
    const { complete, fading } = renderOpening();
    fireEvent.click(screen.getByRole("button", { name: "Begin the Story" }));
    const link = screen.getByRole("link", { name: "Play the recording" });
    expect(link).toHaveAttribute("href", "https://macaulaylibrary.org/asset/228099");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    fireEvent.click(link);
    act(() => vi.advanceTimersByTime(60000));
    expect(fading).not.toHaveBeenCalled();
    expect(complete).not.toHaveBeenCalled();
    expect(document.querySelector("iframe, audio, video")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Continue the Story" }));
    act(() => vi.advanceTimersByTime(3100));
    expect(screen.queryByRole("link", { name: "Play the recording" })).toBeNull();
  });
  it("after continuation the preserved beats and journey advance automatically", () => {
    vi.useFakeTimers();
    const { complete, fading } = renderOpening();
    fireEvent.click(screen.getByRole("button", { name: "Begin the Story" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue the Story" }));
    act(() => vi.advanceTimersByTime(3099));
    expect(fading).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    act(() => vi.advanceTimersByTime(OPENING_REVELATION_VISIBLE_MS + 2499));
    expect(fading).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(fading).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(OPENING_JOURNEY_MS - 1));
    expect(complete).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(complete).toHaveBeenCalledTimes(1);
  });
  it("revelation holds 2.5s of fully readable time after every line and credit is visible", () => {
    vi.useFakeTimers();
    const { fading } = renderOpening();
    fireEvent.click(screen.getByRole("button", { name: "Begin the Story" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue the Story" }));
    act(() => vi.advanceTimersByTime(OPENING_SILENCE_MS));
    expect(screen.getByText(/song of the Kaua/)).toBeInTheDocument();
    expect(screen.getByText("The species is now extinct.")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(OPENING_REVELATION_VISIBLE_MS + 2499));
    expect(fading).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(fading).toHaveBeenCalledTimes(1);
  });
  it("Explore without sound exits directly without starting any timed narrative", () => {
    vi.useFakeTimers();
    const { complete, fading, exitToLanding } = renderOpening();
    fireEvent.click(screen.getByRole("button", { name: "Explore without sound" }));
    expect(exitToLanding).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(60000));
    expect(fading).not.toHaveBeenCalled();
    expect(complete).not.toHaveBeenCalled();
  });
  it("Escape during the journey skips once and unmount cancels reveal callbacks", () => {
    vi.useFakeTimers();
    const complete = vi.fn();
    const reveal = vi.fn();
    const { unmount } = render(<OpeningExperience onComplete={complete} onFading={vi.fn()} onExitToLanding={vi.fn()} onMarkerReveal={reveal} />);
    fireEvent.click(screen.getByRole("button", { name: "Begin the Story" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue the Story" }));
    act(() => vi.advanceTimersByTime(3100));
    act(() => vi.advanceTimersByTime(OPENING_REVELATION_VISIBLE_MS + 2500));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(complete).toHaveBeenCalledTimes(1);
    unmount();
    const calls = reveal.mock.calls.length;
    act(() => vi.advanceTimersByTime(60000));
    expect(reveal).toHaveBeenCalledTimes(calls);
    expect(complete).toHaveBeenCalledTimes(1);
  });
});

describe("Opening exit focus restoration", () => {
  it("Explore without sound restores focus to the Begin Exploring CTA on landing", async () => {
    render(<AtlasHome />);
    fireEvent.click(await screen.findByRole("button", { name: "Explore without sound" }));
    expect(screen.getByRole("button", { name: "Begin Exploring" })).toHaveFocus();
    expect(document.querySelector(".ea-stories button")).toBeNull();
  });
  it("skip keeps restoring focus to the first Featured Stories control while exploring", async () => {
    render(<AtlasHome />);
    fireEvent.click(await screen.findByRole("button", { name: "Skip Opening" }));
    expect(document.querySelector(".ea-stories button")).toHaveFocus();
  });
});

describe("Replay Opening", () => {
  it("returning visitor sees the homepage; Replay Opening restarts the invitation", async () => {
    localStorage.setItem(OPENING_SEEN_KEY, "true");
    render(<AtlasHome />);
    expect(await screen.findByRole("button", { name: "The Last Voices" })).toBeInTheDocument();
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
