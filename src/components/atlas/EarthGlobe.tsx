import { useEffect, useMemo, useRef, useState } from "react";
import Globe, { type GlobeMethods } from "react-globe.gl";
import type { Species } from "@/data/species";

type Props = {
  species: Species[];
  showMarkers: boolean;
  /** Explicit camera request; `id` changes on every user selection. */
  focus: { species: Species; id: number } | null;
  selectedId: string | null;
  onSelect: (s: Species) => void;
  onReady: () => void;
  onTextureError: () => void;
};

const TEXTURE = "/textures/earth-blue-marble.jpg";
const BUMP = "/textures/earth-topology.png";

/** Only one marker preview may be open at a time. */
let openPreview: HTMLElement | null = null;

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
  const [globeReady, setGlobeReady] = useState(false);
  const appliedFocusId = useRef<number | null>(null);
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
    if (!globeReady || !g) return;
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
  }, [showMarkers, size.w, globeReady]);

  // Fly only for a new explicit request; pending requests run once the globe is ready.
  useEffect(() => {
    if (!focus || !globeReady || !ref.current) return;
    if (appliedFocusId.current === focus.id) return;
    appliedFocusId.current = focus.id;
    const target = focus.species;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const altitude = (wrap.current?.clientWidth ?? 1024) < 768 ? 2.4 : 1.9;
    ref.current.pointOfView(
      { lat: target.anchor.lat - 4, lng: target.anchor.lng, altitude },
      reduced ? 0 : 1800,
    );
  }, [focus, globeReady]);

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
          onGlobeReady={() => {
            setGlobeReady(true);
            onReady();
          }}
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
              <button type="button" aria-label="Open story: ${s.commonName}, ${s.status.toLowerCase()}, ${s.preview.region}" class="ea-marker-btn">
                <span class="ea-marker-pulse"></span>
                <span class="ea-marker-dot"></span>
                <span class="ea-marker-label"><span class="ea-marker-name">${s.commonName}</span><span class="ea-marker-place"><svg aria-hidden="true" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>${s.id === "kauai-oo" ? "Kauaʻi Island, Hawaiʻi" : s.location}</span></span>
              </button>
              <div class="ea-preview" aria-hidden="true">
                <span class="ea-preview-name"></span>
                <span class="ea-preview-meta"><span class="ea-preview-region"></span><span class="ea-preview-status"></span></span>
                <span class="ea-preview-line"></span>
              </div>`;
            const btn = el.querySelector("button");
            if (!btn) return el;
            const set = (sel: string, t: string) => {
              const n = el.querySelector(sel);
              if (n) n.textContent = t;
            };
            set(".ea-preview-name", s.commonName);
            set(".ea-preview-region", s.preview.region);
            set(".ea-preview-status", s.status);
            set(".ea-preview-line", s.preview.line);
            const show = () => {
              if (openPreview && openPreview !== el) openPreview.dataset["preview"] = "off";
              const r = btn.getBoundingClientRect();
              const W = window.innerWidth;
              const H = window.innerHeight;
              // Flip away from viewport edges so the card stays on screen and off the marker.
              el.dataset["side"] = r.left + 300 > W ? "left" : "right";
              el.dataset["vert"] = r.top < 140 ? "below" : r.bottom + 40 > H ? "above" : "mid";
              el.dataset["preview"] = "on";
              openPreview = el;
            };
            const hide = () => {
              el.dataset["preview"] = "off";
              if (openPreview === el) openPreview = null;
            };
            btn.addEventListener("pointerenter", (e) => {
              if (e.pointerType === "mouse") show();
            });
            btn.addEventListener("pointerleave", hide);
            btn.addEventListener("focus", () => {
              if (btn.matches(":focus-visible")) show();
            });
            btn.addEventListener("blur", hide);
            btn.addEventListener("keydown", (e) => {
              if (e.key === "Escape" && el.dataset["preview"] === "on") {
                e.stopPropagation();
                hide();
              }
            });
            btn.addEventListener("pointerdown", (e) => e.stopPropagation());
            btn.addEventListener("click", (e) => {
              e.stopPropagation();
              hide();
              onSelectRef.current(s);
            });
            return el;
          }}
        />
      )}
    </div>
  );
}
