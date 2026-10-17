import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import EarthGlobe from "@/components/atlas/EarthGlobe";
import { retainPositiveSize } from "@/lib/globe-resilience";

const lifecycle = vi.hoisted(() => ({ pause: vi.fn(), resume: vi.fn(), restore: vi.fn(), mounts: 0 }));
const lighting = vi.hoisted(() => ({ ambient: { type: "AmbientLight", intensity: Math.PI }, directional: { type: "DirectionalLight", intensity: Math.PI * 0.6 } }));
vi.mock("react-globe.gl", () => ({ default: forwardRef(function MockGlobe(props: { width: number; height: number; onGlobeReady: () => void }, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useImperativeHandle(ref, () => ({
    renderer: () => ({ domElement: canvas.current, getContext: () => ({ getExtension: () => ({ restoreContext: lifecycle.restore }) }) }),
    pauseAnimation: lifecycle.pause, resumeAnimation: lifecycle.resume,
    lights: () => [lighting.ambient, lighting.directional], controls: () => ({ addEventListener: vi.fn(), removeEventListener: vi.fn() }), camera: () => ({ fov: 50 }), pointOfView: () => ({ lat: 0, lng: 0, altitude: 2.5 }),
  }));
  useEffect(() => { lifecycle.mounts++; props.onGlobeReady(); }, []);
  return <canvas ref={canvas} width={props.width} height={props.height} />;
}) }));
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.clearAllMocks(); lifecycle.mounts = 0; });

describe("B01 globe lifecycle", () => {
  it("retains last positive dimensions for zero, negative and non-finite measurements", () => {
    const previous = { w: 1058, h: 640 };
    expect(retainPositiveSize(previous, 0, 640)).toBe(previous);
    expect(retainPositiveSize(previous, 1058, 0)).toBe(previous);
    expect(retainPositiveSize(previous, -1, 640)).toBe(previous);
    expect(retainPositiveSize(previous, NaN, 640)).toBe(previous);
    expect(retainPositiveSize(previous, 390, 844)).toEqual({ w: 390, h: 844 });
  });
  it("zero-size observations retain the canvas; context loss requests one restore and resumes the same globe", () => {
    vi.useFakeTimers();
    let measure: ((entries: { contentRect: { width: number; height: number } }[]) => void) | undefined;
    const disconnect = vi.fn();
    vi.stubGlobal("ResizeObserver", class {
      constructor(callback: typeof measure) { measure = callback; }
      observe() { measure?.([{ contentRect: { width: 1058, height: 640 } }]); }
      disconnect = disconnect;
    });
    const change = vi.fn();
    const { container, unmount } = render(<EarthGlobe species={[]} showMarkers={false} focus={null} selectedId={null} onSelect={vi.fn()} onReady={vi.fn()} onTextureError={vi.fn()} onContextLostChange={change} />);
    const canvas = container.querySelector("canvas");
    expect(canvas).not.toBeNull();
    // Fill is lifted on the existing light; directional illumination is preserved.
    expect(lighting.ambient.intensity).toBeCloseTo(Math.PI * 1.55);
    expect(lighting.directional.intensity).toBe(Math.PI * 0.6);
    act(() => measure?.([{ contentRect: { width: 0, height: 0 } }]));
    expect(container.querySelector("canvas")).toBe(canvas);
    expect(canvas?.width).toBe(1058);
    act(() => canvas?.dispatchEvent(new Event("webglcontextlost", { cancelable: true })));
    expect(change).toHaveBeenLastCalledWith(true);
    expect(lifecycle.pause).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(1000));
    expect(lifecycle.restore).toHaveBeenCalledTimes(1);
    act(() => canvas?.dispatchEvent(new Event("webglcontextrestored")));
    expect(lifecycle.resume).toHaveBeenCalledTimes(1);
    expect(change).toHaveBeenLastCalledWith(false);
    expect(lifecycle.mounts).toBe(1);
    unmount();
    canvas?.dispatchEvent(new Event("webglcontextlost"));
    expect(lifecycle.pause).toHaveBeenCalledTimes(1);
    expect(disconnect).toHaveBeenCalledTimes(1);
  });
});