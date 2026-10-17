import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import EarthGlobe from "@/components/atlas/EarthGlobe";
import { SPECIES } from "@/data/species";

const camera = vi.hoisted(() => ({
  pov: { lat: 14, lng: 20, altitude: 3 },
  move: vi.fn(),
  start: undefined as (() => void) | undefined,
}));
vi.mock("react-globe.gl", () => ({ default: forwardRef(function MockGlobe(props: { onGlobeReady: () => void }, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useImperativeHandle(ref, () => ({
    renderer: () => ({ domElement: canvas.current, getContext: () => ({ getExtension: () => null }) }),
    lights: () => [], camera: () => ({ fov: 50 }),
    controls: () => ({ addEventListener: (_: string, callback: () => void) => { camera.start = callback; }, removeEventListener: () => { camera.start = undefined; } }),
    pointOfView: (next?: typeof camera.pov, duration?: number) => {
      if (!next) return { ...camera.pov };
      camera.move(next, duration);
      if (duration === 0) camera.pov = { ...next };
      return undefined;
    },
  }));
  useEffect(() => { props.onGlobeReady(); }, []);
  return <canvas ref={canvas} />;
}) }));

beforeEach(() => {
  vi.useFakeTimers();
  camera.pov = { lat: 14, lng: 20, altitude: 3 };
  vi.stubGlobal("ResizeObserver", class {
    constructor(private callback: (entries: { contentRect: { width: number; height: number } }[]) => void) {}
    observe() { this.callback([{ contentRect: { width: 800, height: 600 } }]); }
    disconnect() {}
  });
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.clearAllMocks(); });
const base = { species: SPECIES, showMarkers: true, selectedId: null, onSelect: vi.fn(), onReady: vi.fn(), onTextureError: vi.fn() };
function speciesAt(index: number) {
  const species = SPECIES[index];
  if (!species) throw new Error(`Missing featured species ${index}`);
  return species;
}
const hover = (index: number, id: number) => ({ species: speciesAt(index), id, source: "featured-hover" as const });

describe("Featured camera ownership", () => {
  it("retargets from the current pose and preserves manual zoom for all three species", () => {
    const { rerender } = render(<EarthGlobe {...base} focus={null} />);
    act(() => vi.advanceTimersByTime(120));
    camera.pov = { lat: 10, lng: 42, altitude: 2.8 };
    for (let i = 0; i < 3; i++) {
      rerender(<EarthGlobe {...base} focus={hover(i, i + 1)} />);
      act(() => vi.advanceTimersByTime(120));
      expect(camera.move).toHaveBeenLastCalledWith({ lat: speciesAt(i).anchor.lat - 4, lng: speciesAt(i).anchor.lng, altitude: 2.8 }, 1800);
    }
    expect(camera.move).toHaveBeenNthCalledWith(3, { lat: 10, lng: 42, altitude: 2.8 }, 0);
  });
  it("latest pending hover wins and leaving the card never issues a default reset", () => {
    const { rerender } = render(<EarthGlobe {...base} focus={null} />);
    act(() => vi.advanceTimersByTime(120));
    camera.move.mockClear();
    rerender(<EarthGlobe {...base} focus={hover(0, 1)} featuredHoverId="kauai-oo" />);
    act(() => vi.advanceTimersByTime(60));
    rerender(<EarthGlobe {...base} focus={hover(2, 2)} featuredHoverId="lonesome-george" />);
    act(() => vi.advanceTimersByTime(120));
    expect(camera.move).toHaveBeenCalledTimes(1);
    expect(camera.move.mock.calls[0]?.[0]?.lng).toBe(speciesAt(2).anchor.lng);
    rerender(<EarthGlobe {...base} focus={hover(2, 2)} featuredHoverId={null} />);
    act(() => vi.advanceTimersByTime(3000));
    expect(camera.move).toHaveBeenCalledTimes(1);
  });
  it("manual orbit interrupts a hover flight at its live pose and cancels pending hover", () => {
    const { rerender } = render(<EarthGlobe {...base} focus={null} />);
    act(() => vi.advanceTimersByTime(120));
    rerender(<EarthGlobe {...base} focus={hover(0, 1)} />);
    act(() => vi.advanceTimersByTime(120));
    camera.pov = { lat: 27, lng: 60, altitude: 2.4 };
    act(() => camera.start?.());
    expect(camera.move).toHaveBeenLastCalledWith({ lat: 27, lng: 60, altitude: 2.4 }, 0);
    camera.move.mockClear();
    rerender(<EarthGlobe {...base} focus={hover(1, 2)} />);
    act(() => camera.start?.());
    act(() => vi.advanceTimersByTime(120));
    expect(camera.move).not.toHaveBeenCalled();
  });
  it("does not interrupt or alter the existing Opening focus flight", () => {
    render(<EarthGlobe {...base} openingMarkerReveal={0} focus={{ species: speciesAt(0), id: 1 }} />);
    act(() => vi.advanceTimersByTime(120));
    expect(camera.move).toHaveBeenCalledTimes(1);
    expect(camera.move.mock.calls[0]?.[1]).toBe(1800);
    act(() => camera.start?.());
    expect(camera.move).toHaveBeenCalledTimes(1);
  });
});