import { forwardRef, useEffect, useMemo, useRef } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import EarthGlobe from "@/components/atlas/EarthGlobe";
import { SpeciesEncounter } from "@/components/atlas/SpeciesEncounter";
import { SPECIES } from "@/data/species";
import { ARCHIVE_TRACES } from "@/data/archiveTraces";

// The globe itself is irrelevant here: only the marker card markup is under test.
const camera = vi.hoisted(() => ({ pov: { lat: 14, lng: 20, altitude: 3 }, listeners: new Set<() => void>() }));
vi.mock("react-globe.gl", () => ({
  default: forwardRef(function MockGlobe(props: { onGlobeReady: () => void; htmlElementsData: object[]; htmlElement: (d: object) => HTMLElement }, ref) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const markers = useRef<HTMLDivElement>(null);
    const elements = useMemo(() => props.htmlElementsData.map(props.htmlElement), [props.htmlElementsData, props.htmlElement]);
    useImperativeHandleMock(ref, () => ({
      renderer: () => ({ domElement: canvas.current, getContext: () => ({ getExtension: () => null }) }),
      lights: () => [], camera: () => ({ fov: 50 }),
      controls: () => ({ addEventListener: (_: string, fn: () => void) => camera.listeners.add(fn), removeEventListener: (_: string, fn: () => void) => camera.listeners.delete(fn) }),
      pointOfView: (next?: typeof camera.pov, duration?: number) => { if (next && duration === 0) camera.pov = { ...next }; return camera.pov; },
    }));
    useEffect(() => { markers.current?.replaceChildren(...elements); }, [elements]);
    useEffect(() => { props.onGlobeReady(); }, []);
    return <><canvas ref={canvas} /><div ref={markers} /></>;
  }),
}));

// useImperativeHandle is imported lazily so the mock factory above stays self-contained.
import { useImperativeHandle as useImperativeHandleMock } from "react";

beforeEach(() => {
  vi.useFakeTimers();
  camera.pov = { lat: 14, lng: 20, altitude: 3 };
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ left: 300, right: 340, top: 300, bottom: 340, width: 40, height: 40, x: 300, y: 300, toJSON: () => ({}) });
  vi.stubGlobal("ResizeObserver", class {
    constructor(private callback: (entries: { contentRect: { width: number; height: number } }[]) => void) {}
    observe() { this.callback([{ contentRect: { width: 800, height: 600 } }]); }
    disconnect() {}
  });
});
afterEach(() => { cleanup(); camera.listeners.clear(); vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const CREDIT_MARKERS = [/CC BY/, /Public domain/, /Photo:/, /Shallenberger/, /Wuhan Institute/, /Australian Museum Archives/, /Peter Wilton/];

function renderGlobe() {
  const { container } = render(
    <EarthGlobe species={SPECIES} showMarkers selectedId={null} onSelect={vi.fn()} onReady={vi.fn()} onTextureError={vi.fn()} focus={null} />,
  );
  act(() => vi.advanceTimersByTime(100));
  return container;
}

describe("Globe preview cards carry no attribution clutter", () => {
  it("renders no credit, caption or licence line on any archive card", () => {
    const container = renderGlobe();
    const cards = [...container.querySelectorAll(".ea-trace-card"), ...container.querySelectorAll(".ea-preview")];
    expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) {
      expect(card.querySelector(".ea-trace-credit")).toBeNull();
      expect(card.querySelector(".ea-trace-kind")).toBeNull();
      expect(card.querySelector(".ea-preview-credit")).toBeNull();
      for (const pattern of CREDIT_MARKERS) expect(card.textContent).not.toMatch(pattern);
    }
  });

  it("keeps exactly the four approved lines on an archive record card", () => {
    const container = renderGlobe();
    const trace = ARCHIVE_TRACES.find(t => t.id === "chinese-paddlefish");
    if (!trace) throw new Error("Missing Chinese paddlefish record");
    const card = container.querySelector(`[data-opening-marker="${trace.id}"] .ea-trace-card`);
    if (!card) throw new Error("Missing archive record card");
    expect(card.querySelector(".ea-trace-tag")?.textContent).toBe("Archive record");
    expect(card.querySelector(".ea-trace-name")?.textContent).toBe(trace.commonName);
    expect(card.querySelector(".ea-trace-region")?.textContent).toBe(trace.region);
    expect(card.querySelector(".ea-trace-line")?.textContent).toBe(trace.line);
    // The scientific name is a pinned-only reveal, so the resting card shows four lines.
    expect([...card.querySelectorAll("span")].filter(s => s.textContent && !s.className.includes("sci"))).toHaveLength(4);
  });

  it("keeps the featured card's name, place and date without a credit line", () => {
    const container = renderGlobe();
    const card = container.querySelector('[data-opening-marker="kauai-oo"] .ea-preview');
    if (!card) throw new Error("Missing featured preview card");
    expect(card.querySelector(".ea-preview-name")?.textContent).toBe("Kauaʻi ʻōʻō");
    expect(card.querySelector(".ea-preview-place")?.textContent).toBe("Kauaʻi, Hawaiʻi");
    expect(card.querySelector(".ea-preview-date")?.textContent).toBe("Last recorded: 1987");
  });

  it("still states an image's true type in the record's accessible name", () => {
    const container = renderGlobe();
    const label = container.querySelector('[data-opening-marker="chinese-paddlefish"] .ea-trace-btn')?.getAttribute("aria-label") ?? "";
    expect(label).toContain("Museum specimen");
    expect(label).toContain("Last confirmed record: 2003");
  });
});

describe("Attribution stays with the record", () => {
  it("names the atlas photographer in the Kauaʻi Sources & credits", () => {
    const species = SPECIES.find(s => s.id === "kauai-oo");
    if (!species) throw new Error("Missing Kauaʻi ʻōʻō");
    render(<SpeciesEncounter species={species} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Sources & credits" }));
    expect(screen.getByText(/Robert Shallenberger \/ USFWS · Public domain/)).toBeTruthy();
    const link = screen.getByRole("link", { name: /Wikimedia Commons · Kauaioo\.jpg/ });
    expect(link.getAttribute("href")).toBe("https://commons.wikimedia.org/wiki/File:Kauaioo.jpg");
  });
});
