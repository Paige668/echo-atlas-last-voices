import { useEffect, useMemo, useRef, useState } from "react";
import Globe, { type GlobeMethods } from "react-globe.gl";
import type { Species } from "@/data/species";

type Props = {
  species: Species[];
  showMarkers: boolean;
  focus: Species | null;
  selectedId: string | null;
  onSelect: (s: Species) => void;
  onReady: () => void;
  onTextureError: () => void;
};

const TEXTURE = "/textures/earth-blue-marble.jpg";
const BUMP = "/textures/earth-topology.png";

export default function EarthGlobe({
  species,
  showMarkers,
  focus,
  selectedId,
  onSelect,
  onReady,
  onTextureError,
}: Props) {
  const ref = useRef<GlobeMethods | undefined>(undefined);
  const wrap = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [texOk, setTexOk] = useState(true);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  useEffect(() => {
    const img = new Image();
    img.onerror = () => {
      setTexOk(false);
      onTextureError();
    };
    img.src = TEXTURE;
  }, [onTextureError]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => e &&
      setSize({ w: e.contentRect.width, h: e.contentRect.height }),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Controls: limited zoom, gentle idle rotation only on landing.
  useEffect(() => {
    const g = ref.current;
    if (!g) return;
    const c = g.controls() as unknown as {
      autoRotate: boolean;
      autoRotateSpeed: number;
      minDistance: number;
      maxDistance: number;
      enableDamping: boolean;
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Globe radius is 100. Keep the full sphere recognisable at both extremes;
    // narrow screens need more distance to fit the whole Earth.
    const narrow = size.w < 768;
    c.minDistance = narrow ? 230 : 195;
    c.maxDistance = narrow ? 520 : 420;
    c.enableDamping = true;
    c.autoRotate = !showMarkers && !reduced;
    c.autoRotateSpeed = 0.35;
  }, [showMarkers, size.w]);

  useEffect(() => {
    if (!focus || !ref.current) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const altitude = (wrap.current?.clientWidth ?? 1024) < 768 ? 2.4 : 1.9;
    ref.current.pointOfView(
      { lat: focus.anchor.lat - 4, lng: focus.anchor.lng, altitude },
      reduced ? 0 : 1800,
    );
  }, [focus]);

  const markers = useMemo(() => (showMarkers ? species : []), [showMarkers, species]);

  return (
    <div ref={wrap} className="absolute inset-0">
      {size.w > 0 && (
        <Globe
          ref={ref}
          width={size.w}
          height={size.h}
          backgroundColor="rgba(0,0,0,0)"
          globeImageUrl={texOk ? TEXTURE : null}
          bumpImageUrl={texOk ? BUMP : null}
          showAtmosphere
          atmosphereColor="#a9c8dd"
          atmosphereAltitude={0.16}
          showGraticules={false}
          onGlobeReady={onReady}
          animateIn
          htmlElementsData={markers}
          htmlLat={(d) => (d as Species).anchor.lat}
          htmlLng={(d) => (d as Species).anchor.lng}
          htmlAltitude={0.01}
          htmlTransitionDuration={0}
          htmlElementVisibilityModifier={(el, visible) => {
            el.style.opacity = visible ? "1" : "0";
            el.style.pointerEvents = visible ? "auto" : "none";
            (el.querySelector("button") as HTMLButtonElement | null)?.setAttribute(
              "tabindex",
              visible ? "0" : "-1",
            );
          }}
          htmlElement={(d) => {
            const s = d as Species;
            const el = document.createElement("div");
            el.className = "ea-marker";
            el.dataset["selected"] = String(selectedId === s.id);
            el.innerHTML = `
              <button type="button" aria-label="Open story: ${s.commonName}" class="ea-marker-btn">
                <span class="ea-marker-pulse"></span>
                <span class="ea-marker-dot"></span>
                <span class="ea-marker-label">${s.commonName}</span>
              </button>`;
            const btn = el.querySelector("button")!;
            btn.addEventListener("pointerdown", (e) => e.stopPropagation());
            btn.addEventListener("click", (e) => {
              e.stopPropagation();
              onSelectRef.current(s);
            });
            return el;
          }}
        />
      )}
    </div>
  );
}
