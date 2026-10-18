import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OpeningExperience } from "@/components/atlas/OpeningExperience";
import { AtlasHome } from "@/components/atlas/AtlasHome";
import { edgeClampShift } from "@/lib/card-clamp";
import { OPENING_JOURNEY_MS, OPENING_REVELATION_MS, OPENING_SILENCE_MS } from "@/lib/opening-state";

// Capture the props AtlasHome passes to the globe without WebGL.
const captured: { props: Record<string, unknown> } = { props: {} };
vi.mock("@/components/atlas/EarthGlobe", () => ({
  default: (props: Record<string, unknown>) => { captured.props = props; return <div data-testid="mock-earth" />; },
}));

afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); localStorage.clear(); });

function renderOpening() {
  const complete = vi.fn();
  const fading = vi.fn();
  const exitToLanding = vi.fn();
  render(<OpeningExperience onComplete={complete} onFading={fading} onExitToLanding={exitToLanding} />);
  return { complete, fading, exitToLanding };
}

function completeJourneyNaturally() {
  fireEvent.click(screen.getByRole("button", { name: "Begin the Story" }));
  fireEvent.click(screen.getByRole("button", { name: "Continue the Story" }));
  act(() => vi.advanceTimersByTime(OPENING_SILENCE_MS));
  act(() => vi.advanceTimersByTime(OPENING_REVELATION_MS));
  act(() => vi.advanceTimersByTime(OPENING_JOURNEY_MS + 100));
}

describe("preview card edge clamping", () => {
  it("leaves fully visible cards unmoved", () => {
    expect(edgeClampShift(100, 400, 1280)).toBe(0);
  });
  it("pushes cards in from the left edge with an 8px margin", () => {
    expect(edgeClampShift(-30, 200, 1280)).toBe(38);
  });
  it("pulls cards in from the right edge with an 8px margin", () => {
    expect(edgeClampShift(1100, 1300, 1280)).toBe(-28);
  });
  it("clamps vertically the same way", () => {
    expect(edgeClampShift(-10, 300, 844)).toBe(18);
    expect(edgeClampShift(700, 900, 844)).toBe(-64);
  });
});

describe("Opening completion signaling", () => {
  it("natural journey completion reports natural=true", () => {
    vi.useFakeTimers();
    const { complete } = renderOpening();
    completeJourneyNaturally();
    expect(complete).toHaveBeenCalledTimes(1);
    expect(complete).toHaveBeenCalledWith(true);
  });
  it("Skip Opening reports natural=false", () => {
    const { complete } = renderOpening();
    fireEvent.click(screen.getByRole("button", { name: "Skip Opening" }));
    expect(complete).toHaveBeenCalledTimes(1);
    expect(complete).toHaveBeenCalledWith(false);
  });
  it("Escape reports natural=false", () => {
    const { complete } = renderOpening();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(complete).toHaveBeenCalledWith(false);
  });
  it("Explore without sound never completes the Opening", () => {
    const { complete, exitToLanding } = renderOpening();
    fireEvent.click(screen.getByRole("button", { name: "Explore without sound" }));
    expect(exitToLanding).toHaveBeenCalledTimes(1);
    expect(complete).not.toHaveBeenCalled();
  });
});

describe("automatic Kauaʻi preview requests", () => {
  it("reveals stories 400ms after actual preview without ending the 9330ms journey", async () => {
    vi.useFakeTimers();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({} as WebGLRenderingContext);
    render(<AtlasHome />);
    await act(async () => { await Promise.resolve(); });
    fireEvent.click(screen.getByRole("button", { name: "Begin the Story" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue the Story" }));
    act(() => vi.advanceTimersByTime(OPENING_SILENCE_MS));
    act(() => vi.advanceTimersByTime(OPENING_REVELATION_MS));
    act(() => vi.advanceTimersByTime(6520));
    expect(captured.props["autoPreviewNonce"]).toBe(1);
    const notify = captured.props["onAutoPreviewShown"];
    if (typeof notify !== "function") throw new Error("Missing preview handoff");
    act(() => notify());
    act(() => vi.advanceTimersByTime(399));
    expect(document.querySelector("main")?.hasAttribute("data-opening-stories")).toBe(false);
    act(() => vi.advanceTimersByTime(1));
    expect(document.querySelector("main")?.hasAttribute("data-opening-stories")).toBe(true);
    expect(screen.queryByRole("button", { name: "Skip Opening" })).toBeNull();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(captured.props["openingMarkerReveal"]).not.toBeNull();
    expect(OPENING_JOURNEY_MS).toBe(9330);
    act(() => vi.advanceTimersByTime(2410));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(captured.props["openingMarkerReveal"]).toBeNull();
  });
  it("natural completion requests the preview exactly once", async () => {
    vi.useFakeTimers();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({} as WebGLRenderingContext);
    render(<AtlasHome />);
    await act(async () => { await Promise.resolve(); });
    completeJourneyNaturally();
    await act(async () => { await Promise.resolve(); });
    expect(captured.props["autoPreviewNonce"]).toBe(1);
  });
  it("Skip Opening never requests the preview", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({} as WebGLRenderingContext);
    render(<AtlasHome />);
    fireEvent.click(screen.getByRole("button", { name: "Skip Opening" }));
    expect(captured.props["autoPreviewNonce"]).toBe(0);
  });
  it("Explore without sound never requests the preview", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({} as WebGLRenderingContext);
    render(<AtlasHome />);
    fireEvent.click(screen.getByRole("button", { name: "Explore without sound" }));
    expect(captured.props["autoPreviewNonce"]).toBe(0);
  });
  it("Replay followed by natural completion requests it again", async () => {
    vi.useFakeTimers();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({} as WebGLRenderingContext);
    render(<AtlasHome />);
    await act(async () => { await Promise.resolve(); });
    fireEvent.click(screen.getByRole("button", { name: "Skip Opening" }));
    expect(captured.props["autoPreviewNonce"]).toBe(0);
    fireEvent.click(screen.getByRole("button", { name: "Replay Opening" }));
    expect(captured.props["autoPreviewNonce"]).toBe(0);
    completeJourneyNaturally();
    await act(async () => { await Promise.resolve(); });
    expect(captured.props["autoPreviewNonce"]).toBe(1);
  });
});
