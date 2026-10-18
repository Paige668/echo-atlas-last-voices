import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import EarthGlobe from "@/components/atlas/EarthGlobe";
import { SPECIES } from "@/data/species";
import { ARCHIVE_TRACES } from "@/data/archiveTraces";

const camera = vi.hoisted(() => ({ pov: { lat: 14, lng: 20, altitude: 3 }, listeners: new Set<() => void>() }));
vi.mock("react-globe.gl", () => ({ default: forwardRef(function MockGlobe(props: { onGlobeReady: () => void; htmlElementsData: object[]; htmlElement: (d: object) => HTMLElement }, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const markers = useRef<HTMLDivElement>(null);
  const elements = useMemo(() => props.htmlElementsData.map(props.htmlElement), [props.htmlElementsData, props.htmlElement]);
  useImperativeHandle(ref, () => ({
    renderer: () => ({ domElement: canvas.current, getContext: () => ({ getExtension: () => null }) }),
    lights: () => [], camera: () => ({ fov: 50 }),
    controls: () => ({ addEventListener: (_: string, fn: () => void) => camera.listeners.add(fn), removeEventListener: (_: string, fn: () => void) => camera.listeners.delete(fn) }),
    pointOfView: (next?: typeof camera.pov, duration?: number) => {
      if (!next) return { ...camera.pov };
      if (duration === 0) camera.pov = { ...next };
      return undefined;
    },
  }));
  useEffect(() => { markers.current?.replaceChildren(...elements); }, [elements]);
  useEffect(() => { props.onGlobeReady(); }, []);
  return <><canvas ref={canvas} /><div ref={markers} /></>;
}) }));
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
const base = { species: SPECIES, showMarkers: true, selectedId: null, onSelect: vi.fn(), onReady: vi.fn(), onTextureError: vi.fn() };
const records = [...SPECIES, ...ARCHIVE_TRACES];
const request = (record: typeof records[number], id: number) => ({ species: record, id, source: "archive-peek" as const });
const settle = (record: typeof records[number]) => { camera.pov = { ...camera.pov, lat: record.anchor.lat - 4, lng: record.anchor.lng }; act(() => vi.advanceTimersByTime(48)); };
describe("Opening automatic preview retirement", () => {
  it("expires 5 seconds after marker visibility; rerenders cannot reopen, Replay can", () => {
    let shownAt = 0;
    const shown = vi.fn(() => { shownAt = Date.now(); });
    const { rerender } = render(<EarthGlobe {...base} focus={null} autoPreviewNonce={1} onAutoPreviewShown={shown} openingMarkerReveal={0} />);
    act(() => vi.advanceTimersByTime(1000)); expect(shown).not.toHaveBeenCalled();
    rerender(<EarthGlobe {...base} focus={null} autoPreviewNonce={1} onAutoPreviewShown={shown} openingMarkerReveal={1} />);
    act(() => vi.advanceTimersByTime(16)); expect(shown).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(shownAt + 4999 - Date.now())); expect(document.querySelector('[data-preview="on"]')).not.toBeNull();
    act(() => vi.advanceTimersByTime(1)); expect(document.querySelector('[data-preview="on"]')).toBeNull();
    rerender(<EarthGlobe {...base} focus={null} autoPreviewNonce={1} onAutoPreviewShown={() => shown()} />);
    act(() => vi.advanceTimersByTime(100)); expect(shown).toHaveBeenCalledTimes(1);
    rerender(<EarthGlobe {...base} focus={null} autoPreviewNonce={0} />);
    rerender(<EarthGlobe {...base} focus={null} autoPreviewNonce={1} onAutoPreviewShown={shown} />);
    act(() => vi.advanceTimersByTime(16)); expect(shown).toHaveBeenCalledTimes(2);
  });
  it("card leave resumes automatic time, not the manual 180ms hide; manual hover still works", () => {
    render(<EarthGlobe {...base} focus={null} autoPreviewNonce={1} />);
    act(() => vi.advanceTimersByTime(16));
    const card = document.querySelector('[data-auto-preview="on"] .ea-preview');
    if (!card) throw new Error("Missing automatic preview");
    fireEvent(card, Object.assign(new Event("pointerenter"), { pointerType: "mouse" }));
    act(() => vi.advanceTimersByTime(8000)); expect(document.querySelector('[data-preview="on"]')).not.toBeNull();
    fireEvent(card, Object.assign(new Event("pointerleave"), { pointerType: "mouse" }));
    act(() => vi.advanceTimersByTime(200)); expect(document.querySelector('[data-preview="on"]')).not.toBeNull();
    fireEvent.wheel(document.querySelector(".ea-globe-wrap") ?? document.body);
    expect(document.querySelector('[data-preview="on"]')).toBeNull();
    const button = document.querySelector('[data-opening-marker="kauai-oo"] button');
    if (!button) throw new Error("Missing marker");
    fireEvent(button, Object.assign(new Event("pointerenter"), { pointerType: "mouse" }));
    act(() => vi.advanceTimersByTime(6000)); expect(document.querySelector('[data-preview="on"]')).not.toBeNull();
    fireEvent(button, Object.assign(new Event("pointerleave"), { pointerType: "mouse" }));
    act(() => vi.advanceTimersByTime(180)); expect(document.querySelector('[data-preview="on"]')).toBeNull();
  });
});
describe("Archive one-shot existing previews", () => {
  it("clears a manual preview when leaving Exploring and ignores its detached marker", () => {
    const { container, rerender } = render(<EarthGlobe {...base} focus={null} />);
    const root = container.querySelector(".ea-globe-wrap");
    const marker = container.querySelector('.ea-marker-btn');
    if (!marker) throw new Error("Missing featured marker");
    fireEvent(marker, Object.assign(new Event("pointerenter"), { pointerType: "mouse" }));
    expect(root?.getAttribute("data-focus")).toBe("on");
    rerender(<EarthGlobe {...base} focus={null} showMarkers={false} />);
    expect(root?.hasAttribute("data-focus")).toBe(false);
    fireEvent(marker, Object.assign(new Event("pointerenter"), { pointerType: "mouse" }));
    expect(root?.hasAttribute("data-focus")).toBe(false);
    rerender(<EarthGlobe {...base} focus={null} />);
    expect(document.querySelectorAll('[data-preview="on"]')).toHaveLength(0);
  });
  it("clears preview ownership on Encounter entry, return and unmount", () => {
    const { container, rerender, unmount } = render(<EarthGlobe {...base} focus={null} />);
    const root = container.querySelector(".ea-globe-wrap");
    const show = () => {
      const marker = container.querySelector('.ea-marker-btn');
      if (!marker) throw new Error("Missing featured marker");
      fireEvent(marker, Object.assign(new Event("pointerenter"), { pointerType: "mouse" }));
      expect(root?.getAttribute("data-focus")).toBe("on");
    };
    show();
    rerender(<EarthGlobe {...base} focus={null} selectedId="kauai-oo" />);
    expect(root?.hasAttribute("data-focus")).toBe(false);
    rerender(<EarthGlobe {...base} focus={null} />);
    expect(document.querySelectorAll('[data-preview="on"]')).toHaveLength(0);
    show();
    unmount();
    expect(root?.hasAttribute("data-focus")).toBe(false);
  });
  it.each(records)("waits for $commonName to settle, opens one existing preview, and does not reopen after dismissal", record => {
    const { rerender } = render(<EarthGlobe {...base} focus={request(record, 1)} archivePreviewRequestId={1} />);
    act(() => vi.advanceTimersByTime(1000));
    expect(document.querySelectorAll('[data-preview="on"]')).toHaveLength(0);
    settle(record);
    expect(document.querySelectorAll('[data-preview="on"]')).toHaveLength(1);
    expect(document.querySelector(`[data-opening-marker="${record.id}"]`)?.getAttribute("data-preview")).toBe("on");
    fireEvent.pointerDown(document.body);
    rerender(<EarthGlobe {...base} focus={request(record, 1)} archivePreviewRequestId={1} featuredHoverId={record.id} />);
    act(() => vi.advanceTimersByTime(3000));
    expect(document.querySelectorAll('[data-preview="on"]')).toHaveLength(0);
  });
  it("manual input cancels a pending preview; returning cancels the next request", () => {
    const record = SPECIES[0];
    if (!record) throw new Error("Missing Kauaʻi");
    const { rerender } = render(<EarthGlobe {...base} focus={request(record, 1)} archivePreviewRequestId={1} />);
    act(() => vi.advanceTimersByTime(150));
    act(() => camera.listeners.forEach(fn => fn()));
    settle(record);
    expect(document.querySelectorAll('[data-preview="on"]')).toHaveLength(0);
    rerender(<EarthGlobe {...base} focus={request(record, 2)} archivePreviewRequestId={2} />);
    rerender(<EarthGlobe {...base} focus={null} archivePreviewRequestId={null} />);
    act(() => vi.advanceTimersByTime(3000));
    expect(document.querySelectorAll('[data-preview="on"]')).toHaveLength(0);
  });
  it("rapid retarget opens only the latest record and return hides it", () => {
    const first = records[0], last = records[14];
    if (!first || !last) throw new Error("Missing records");
    const { rerender } = render(<EarthGlobe {...base} focus={request(first, 1)} archivePreviewRequestId={1} />);
    act(() => vi.advanceTimersByTime(150));
    rerender(<EarthGlobe {...base} focus={request(last, 2)} archivePreviewRequestId={2} />);
    act(() => vi.advanceTimersByTime(150));
    settle(last);
    expect(document.querySelectorAll('[data-preview="on"]')).toHaveLength(1);
    expect(document.querySelector(`[data-opening-marker="${last.id}"]`)?.getAttribute("data-preview")).toBe("on");
    rerender(<EarthGlobe {...base} focus={null} archivePreviewRequestId={null} />);
    expect(document.querySelectorAll('[data-preview="on"]')).toHaveLength(0);
  });
});