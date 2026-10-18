import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AtlasHome } from "@/components/atlas/AtlasHome";
import { OpeningExperience } from "@/components/atlas/OpeningExperience";

const camera = vi.hoisted(() => ({ props: {} as { archivePreviewRequestId?: number | null; defaultViewId?: number; featuredHoverId?: string | null; focus?: { id: number; species: { id: string }; source?: string } | null } }));
vi.mock("@/components/atlas/EarthGlobe", () => ({ default: (props: typeof camera.props) => { camera.props = props; return <div data-testid="delayed-earth" />; } }));

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({} as WebGLRenderingContext);
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); localStorage.clear(); });

describe("B01 homepage access", () => {
  it.each(["Escape", "close button"])("isolates reader background and restores Browse Archive after %s", async method => {
    localStorage.setItem("ea_opening_seen", "true");
    render(<AtlasHome />);
    await screen.findByTestId("delayed-earth");
    fireEvent.click(screen.getByRole("button", { name: "Begin Exploring" }));
    const browse = screen.getByRole("button", { name: "Browse Archive" });
    browse.focus(); fireEvent.click(browse);
    expect(screen.getByRole("button", { name: "Close archive reader" })).toHaveFocus();
    expect(browse.closest("[inert]")).not.toBeNull();
    expect(browse.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(screen.queryByRole("button", { name: "Replay Opening" })).toBeNull();
    expect(screen.getByRole("dialog").closest("[inert]")).toBeNull();
    if (method === "Escape") fireEvent.keyDown(window, { key: "Escape" });
    else fireEvent.click(screen.getByRole("button", { name: "Close archive reader" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(browse).toHaveFocus();
    expect(browse.closest("[inert]")).toBeNull();
    expect(screen.getByRole("button", { name: "Replay Opening" })).toBeEnabled();
  });

  it("Archive Peek preserves all 15 record indices and cancels preview requests on button or Escape return", async () => {
    localStorage.setItem("ea_opening_seen", "true");
    render(<AtlasHome />);
    await screen.findByTestId("delayed-earth");
    fireEvent.click(screen.getByRole("button", { name: "Begin Exploring" }));
    fireEvent.click(screen.getByRole("button", { name: "Browse Archive" }));
    for (let i = 0; i < 15; i++) {
      fireEvent.click(screen.getByRole("button", { name: "View on Globe" }));
      expect(camera.props.focus?.source).toBe("archive-peek");
      expect(camera.props.archivePreviewRequestId).toBe(camera.props.focus?.id);
      expect(camera.props.defaultViewId).toBe(1);
      const back = screen.getByRole("button", { name: `Back to Archive · ${String(i + 1).padStart(2, "0")} / 15` });
      if (i % 2) fireEvent.keyDown(window, { key: "Escape" });
      else fireEvent.click(back);
      expect(camera.props.archivePreviewRequestId).toBeNull();
      expect(camera.props.focus).toBeNull();
      expect(document.querySelector(".ea-reader-progress")?.textContent).toBe(`${String(i + 1).padStart(2, "0")} / 15`);
      if (i < 14) fireEvent.click(screen.getByRole("button", { name: "Next record" }));
    }
  });
  it("rapid mouse hover selects the latest species through the existing focus channel; leaving never resets it", async () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    localStorage.setItem("ea_opening_seen", "true");
    render(<AtlasHome />);
    await screen.findByTestId("delayed-earth");
    fireEvent.click(screen.getByRole("button", { name: "Begin Exploring" }));
    const cards = screen.getAllByRole("button", { name: /Open story:/ });
    for (const [i, id] of ["kauai-oo", "thylacine", "lonesome-george"].entries()) {
      const card = cards[i];
      if (!card) throw new Error(`Missing card ${i}`);
      const event = new Event("pointerover", { bubbles: true });
      Object.defineProperty(event, "pointerType", { value: "mouse" });
      fireEvent(card, event);
      expect(camera.props.focus).toMatchObject({ id: i + 1, species: { id }, source: "featured-hover" });
      expect(camera.props.featuredHoverId).toBe(id);
      expect(camera.props.defaultViewId).toBe(1);
    }
    const last = cards[2];
    if (!last) throw new Error("Missing George card");
    fireEvent.pointerOut(last, { relatedTarget: document.body });
    expect(camera.props.featuredHoverId).toBeNull();
    expect(camera.props.focus?.species.id).toBe("lonesome-george");
    expect(camera.props.defaultViewId).toBe(1);
  });
  it("touch does not request hover focus and every card still directly opens its story", async () => {
    localStorage.setItem("ea_opening_seen", "true");
    render(<AtlasHome />);
    await screen.findByTestId("delayed-earth");
    fireEvent.click(screen.getByRole("button", { name: "Begin Exploring" }));
    for (const [i, id] of ["kauai-oo", "thylacine", "lonesome-george"].entries()) {
      const card = screen.getAllByRole("button", { name: /Open story:/ })[i];
      if (!card) throw new Error(`Missing card ${i}`);
      fireEvent.pointerOver(card, { pointerType: "touch" });
      expect(camera.props.focus).toBeNull();
      fireEvent.click(card);
      expect(camera.props.focus?.species.id).toBe(id);
      expect(camera.props.focus?.source).toBeUndefined();
      fireEvent.click(screen.getByRole("button", { name: "Return to Earth" }));
    }
  });
  it("normal entry and Encounter return request default scale without replaying Opening", async () => {
    localStorage.setItem("ea_opening_seen", "true");
    render(<AtlasHome />);
    await screen.findByTestId("delayed-earth");
    fireEvent.click(screen.getByRole("button", { name: "Begin Exploring" }));
    expect(camera.props.defaultViewId).toBe(1);
    expect(camera.props.focus).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Open story: Kaua/ }));
    expect(camera.props.focus?.species.id).toBe("kauai-oo");
    fireEvent.click(screen.getByRole("button", { name: "Return to Earth" }));
    expect(camera.props.defaultViewId).toBe(2);
    expect(camera.props.focus).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Open story: Kaua/ }));
    expect(camera.props.focus?.id).toBe(2);
    fireEvent.click(screen.getByRole("button", { name: "Return to Earth" }));
    fireEvent.click(screen.getByRole("button", { name: "Replay Opening" }));
    fireEvent.click(screen.getByRole("button", { name: "Skip Opening" }));
    fireEvent.click(screen.getByRole("button", { name: /Open story: Kaua/ }));
    expect(camera.props.focus?.id).toBe(3);
  });
  it("returning visitor never mounts Opening and can explore while Earth is still initializing", async () => {
    localStorage.setItem("ea_opening_seen", "true");
    render(<AtlasHome />);
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Begin Exploring" }));
    expect(await screen.findByRole("button", { name: /Open story: Kaua/ })).toBeEnabled();
    expect(document.querySelector("main")?.inert).not.toBe(true);
    expect(screen.getByRole("status")).toBeInTheDocument();
  });
  it("first visit stays cinematic with unavailable storage; silent exit still restores landing", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    render(<AtlasHome />);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(document.querySelector("main")).toHaveAttribute("aria-hidden", "true");
    fireEvent.click(screen.getByRole("button", { name: "Explore without sound" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "Begin Exploring" })).toBeEnabled();
  });
  it("delayed Earth does not prematurely close journey, and completion exposes exploration", async () => {
    render(<AtlasHome />);
    await screen.findByTestId("delayed-earth");
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole("button", { name: "Begin the Story" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue the Story" }));
    act(() => vi.advanceTimersByTime(3100));
    act(() => vi.advanceTimersByTime(4950));
    expect(screen.getByRole("dialog")).toHaveAttribute("data-journey", "true");
    const focusId = camera.props.focus?.id;
    expect(camera.props.focus?.species.id).toBe("kauai-oo");
    act(() => vi.advanceTimersByTime(9450));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: /Open story: Kaua/ })).toBeEnabled();
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(camera.props.focus?.id).toBe(focusId);
    expect(camera.props.defaultViewId).toBe(0);
  });
  it("unavailable WebGL still allows Skip and species navigation", () => {
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(null);
    render(<AtlasHome />);
    fireEvent.click(screen.getByRole("button", { name: "Skip Opening" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByText("Simplified view")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Open story: Kaua/ })).toBeEnabled();
  });
});

describe("B01 suspended automatic transitions", () => {
  it("resumes overdue journey once even if its timers never fired", () => {
    vi.useFakeTimers();
    const complete = vi.fn();
    render(<OpeningExperience onComplete={complete} onFading={vi.fn()} onExitToLanding={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Begin the Story" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue the Story" }));
    act(() => vi.advanceTimersByTime(3100));
    act(() => vi.advanceTimersByTime(4950));
    vi.setSystemTime(Date.now() + 20000);
    act(() => window.dispatchEvent(new Event("pageshow")));
    expect(complete).toHaveBeenCalledTimes(1);
    act(() => window.dispatchEvent(new Event("pageshow")));
    expect(complete).toHaveBeenCalledTimes(1);
  });
  it("resume never advances invitation or Voice choices", () => {
    vi.useFakeTimers();
    const complete = vi.fn();
    const fading = vi.fn();
    render(<OpeningExperience onComplete={complete} onFading={fading} onExitToLanding={vi.fn()} />);
    vi.setSystemTime(Date.now() + 600000);
    act(() => window.dispatchEvent(new Event("pageshow")));
    fireEvent.click(screen.getByRole("button", { name: "Begin the Story" }));
    vi.setSystemTime(Date.now() + 600000);
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    expect(complete).not.toHaveBeenCalled();
    expect(fading).not.toHaveBeenCalled();
  });
});