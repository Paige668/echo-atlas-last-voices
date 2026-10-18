import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Globe, { type GlobeMethods } from "react-globe.gl";
import type { Species } from "@/data/species";
import { ARCHIVE_TRACES, type ArchiveTrace } from "@/data/archiveTraces";
import { THYLACINE_PHOTO_1928 } from "@/data/thylacineTimeline";
import { GEORGE_EXHIBIT_PHOTO } from "@/data/georgeTimeline";
import kauaiOoUsfws from "@/assets/kauai-oo-usfws.jpg.asset.json";
import calibratedEarth from "@/assets/earth-blue-marble-ocean-calibrated.jpg.asset.json";
import { applyOpeningMarkerState } from "@/lib/opening-markers";
import { retainPositiveSize } from "@/lib/globe-resilience";
import { globeFitDistance, resizedGlobeDistance, type GlobeFitMode } from "@/lib/globe-camera";
import { edgeClampShift } from "@/lib/card-clamp";
import { openingPreviewLifetime } from "@/lib/opening-preview";
import { addEarthRim, applyEarthMaterial, getEarthStyle, onEarthStyle, refineEarthAtmosphere } from "@/lib/earth-treatment";
import type { PerspectiveCamera } from "three";

type Props = {
  species: Species[];
  showMarkers: boolean;
  /** Temporary Opening gate; null restores the unmodified visibility rules. */
  openingMarkerReveal?: number | null;
  /** >0 requests a one-shot automatic Kauaʻi preview after a natural Opening. */
  autoPreviewNonce?: number;
  onAutoPreviewShown?: () => void;
  /** One-shot Archive Peek request; null cancels/hides its automatic preview. */
  archivePreviewRequestId?: number | null;
  /** Explicit camera request; `id` changes on every user selection. */
  focus: { species: { id: string; anchor: { lat: number; lng: number } }; id: number; source?: "featured-hover" | "archive-peek" } | null;
  featuredHoverId?: string | null;
  defaultViewId?: number;
  selectedId: string | null;
  onSelect: (s: Species) => void;
  onReady: () => void;
  onTextureError: () => void;
  onContextLostChange?: (lost: boolean) => void;
};

// Reversible ocean calibration: set false for the untouched original NASA map.
const USE_CALIBRATED_OCEANS = true;
const TEXTURE = USE_CALIBRATED_OCEANS ? calibratedEarth.url : "/textures/earth-blue-marble.jpg";
const BUMP = "/textures/earth-topology.png";

/** Hover photos: only hosted images whose licence permits reuse. */
const MARKER_PHOTOS: Record<string, { src: string; place: string; date: string; width?: number }> = {
  // USFWS photo, public domain (PD-USGov-FWS); photographer per Wikimedia Commons File:Kauaioo.jpg. Native 260px wide — kept small.
  // Attribution is no longer printed on the hover card: it is stated where the record is read —
  // the Archive reader caption and each species' Sources & credits.
  "kauai-oo": { src: kauaiOoUsfws.url, place: "Kauaʻi, Hawaiʻi", date: "Last recorded: 1987", width: 230 },
  thylacine: { src: THYLACINE_PHOTO_1928.src, place: "Tasmania, Australia", date: "Last known captive died: 1936" },
  "lonesome-george": { src: GEORGE_EXHIBIT_PHOTO.src, place: "Pinta Island, Galápagos", date: "George died: 2012" },
};

/** Hover-to-hold: short cancellable dismissals so the pointer can cross from marker to card. */
const HOLD_MS = 180;
const pendingHides = new Set<ReturnType<typeof setTimeout>>();
function holdController(hide: () => void) {
  let t: ReturnType<typeof setTimeout> | null = null;
  const cancel = () => { if (t) { clearTimeout(t); pendingHides.delete(t); t = null; } };
  const later = () => {
    cancel();
    t = setTimeout(() => { if (t) pendingHides.delete(t); t = null; hide(); }, HOLD_MS);
    pendingHides.add(t);
  };
  return { cancel, later };
}
function clearPendingHides() {
  pendingHides.forEach((t) => clearTimeout(t));
  pendingHides.clear();
}

/** Stage 6B archive traces: text-only, never trigger the cinematic focus. */
let pinnedTrace: HTMLElement | null = null;
let hoverTrace: HTMLElement | null = null;
function closePinned() {
  if (!pinnedTrace) return;
  pinnedTrace.dataset["pinned"] = "off";
  pinnedTrace.querySelector("button")?.setAttribute("aria-expanded", "false");
  pinnedTrace = null;
}
function placeCard(el: HTMLElement, btn: HTMLElement) {
  const r = btn.getBoundingClientRect();
  el.dataset["side"] = r.left + 260 > window.innerWidth ? "left" : "right";
  el.dataset["vert"] = r.top < 170 ? "below" : r.bottom + 170 > window.innerHeight ? "above" : "mid";
  // Only the source-link card needs a narrow-screen edge guard; other traces stay unchanged.
  if (el.dataset["sourceLink"] === "true") {
    const card = el.querySelector<HTMLElement>(".ea-trace-card");
    if (card) {
      card.style.setProperty("--ea-source-card-shift", "0px");
      const bounds = card.getBoundingClientRect();
      const shift = bounds.left < 8 ? 8 - bounds.left : bounds.right > window.innerWidth - 8 ? window.innerWidth - 8 - bounds.right : 0;
      card.style.setProperty("--ea-source-card-shift", `${shift}px`);
    }
  }
}
function traceElement(t: ArchiveTrace, register: (preview: { show: () => void; hide: () => void }) => void) {
  const el = document.createElement("div");
  el.className = "ea-trace";
  const cardId = `ea-trace-${t.id}`;
  el.innerHTML = `
    <button type="button" class="ea-trace-btn" aria-expanded="false" aria-controls="${cardId}">
      <span class="ea-trace-halo"></span>
      <span class="ea-trace-glow"></span>
      <span class="ea-trace-dot"></span>
    </button>
    <div class="ea-trace-card" id="${cardId}" role="note">
      <span class="ea-trace-tag">Archive record</span>
      <span class="ea-trace-name"></span>
      <span class="ea-trace-sci"></span>
      <span class="ea-trace-region"></span>
      <span class="ea-trace-line"></span>
    </div>`;
  const btn = el.querySelector("button") as HTMLButtonElement;
  const q = (s: string, v: string) => { const n = el.querySelector(s); if (n) n.textContent = v; };
  q(".ea-trace-name", t.commonName);
  q(".ea-trace-sci", t.scientificName);
  q(".ea-trace-region", t.region);
  q(".ea-trace-line", t.line);
  if (t.image) {
    const card = el.querySelector(".ea-trace-card");
    const img = document.createElement("img");
    img.src = t.image.src;
    img.alt = "";
    img.decoding = "async";
    img.loading = "lazy";
    card?.prepend(img);
    el.dataset["photo"] = "true";
  }
  // Honest labelling survives in the accessible name: a specimen or a painting is never implied to be a photograph.
  btn.setAttribute("aria-label", `Archive record: ${t.commonName}, ${t.region}. ${t.line}${t.image ? ` · ${t.image.kind}: ${t.image.caption}` : ""}`);
  const card = el.querySelector<HTMLElement>(".ea-trace-card");
  if (t.photographSource && card) {
    el.dataset["sourceLink"] = "true";
    const link = document.createElement("a");
    link.className = "ea-trace-photo-source";
    link.href = t.photographSource.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "View authentic photograph";
    link.title = `${t.photographSource.credit} · ${t.photographSource.date} · Opens in a new tab`;
    card.append(link);
  }
  const show = () => {
    hold.cancel();
    if (hoverTrace === el && el.dataset["preview"] === "on") return;
    if (hoverTrace && hoverTrace !== el) hoverTrace.dataset["preview"] = "off";
    if (el.dataset["pinned"] !== "on") placeCard(el, btn);
    el.dataset["preview"] = "on";
    hoverTrace = el;
  };
  const hide = () => {
    el.dataset["preview"] = "off";
    if (hoverTrace === el) hoverTrace = null;
  };
  const hold = holdController(hide);
  btn.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") show(); });
  btn.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") hold.later(); else hide(); });
  card?.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && el.dataset["preview"] === "on") hold.cancel(); });
  card?.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && el.dataset["preview"] === "on") hold.later(); });
  // The card never navigates; keep its clicks and drags away from the globe and other markers.
  card?.addEventListener("pointerdown", (e) => e.stopPropagation());
  card?.addEventListener("click", (e) => e.stopPropagation());
  btn.addEventListener("focus", () => { if (btn.matches(":focus-visible")) show(); });
  btn.addEventListener("blur", (e) => {
    if (t.photographSource && e.relatedTarget instanceof Node && card?.contains(e.relatedTarget)) return;
    hide();
  });
  if (t.photographSource) {
    card?.addEventListener("focusin", () => hold.cancel());
    card?.addEventListener("focusout", (e) => {
      if (!(e.relatedTarget instanceof Node) || !el.contains(e.relatedTarget)) hide();
    });
  }
  btn.addEventListener("pointerdown", (e) => e.stopPropagation());
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (pinnedTrace === el) { closePinned(); return; }
    closePinned();
    placeCard(el, btn);
    el.dataset["pinned"] = "on";
    btn.setAttribute("aria-expanded", "true");
    pinnedTrace = el;
  });
  btn.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && el.dataset["preview"] === "on" && el.dataset["pinned"] !== "on") {
      e.stopPropagation();
      hide();
    }
  });
  register({ show, hide });
  return el;
}

export default function EarthGlobe({
  species,
  showMarkers,
  openingMarkerReveal = null,
  autoPreviewNonce = 0,
  onAutoPreviewShown,
  archivePreviewRequestId = null,
  focus,
  defaultViewId = 0,
  selectedId,
  featuredHoverId = null,
  onSelect,
  onReady,
  onTextureError,
  onContextLostChange,
}: Props) {
  const ref = useRef<GlobeMethods | undefined>(undefined);
  const wrap = useRef<HTMLDivElement>(null);
  // Ownership stays with the retained globe, never a stale module DOM node.
  const openPreview = useRef<HTMLElement | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [texOk, setTexOk] = useState(true);
  const [globeReady, setGlobeReady] = useState(false);
  const appliedFocusId = useRef<number | null>(null);
  const hoverFlight = useRef(false);
  const cancelledHoverId = useRef<number | null>(null);
  const liveFocus = useRef(focus);
  liveFocus.current = focus;
  const hoverMarker = useRef(featuredHoverId);
  hoverMarker.current = featuredHoverId;
  const cameraState = useRef<{ fit: number; defaultId: number } | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const openingCount = useRef<number | null>(openingMarkerReveal);
  openingCount.current = openingMarkerReveal;
  const markerElements = useRef(new Map<string, HTMLElement>());
  /** Programmatic access to each species marker's existing preview show/hide. */
  const markerPreview = useRef(new Map<string, { show: () => void; hide: () => void }>());
  const consumedAutoPreview = useRef(0);
  const dismissAutoPreview = useRef<(() => void) | null>(null);
  // Exploring carries a fuller, more luminous Earth; the approved landing and
  // Opening framing stay exactly as tuned.
  const fitMode: GlobeFitMode = showMarkers ? "exploring" : "landing";
  const [atmosphereColor, setAtmosphereColor] = useState("#c9e6ff");
  useEffect(() => {
    const ids = [...species, ...ARCHIVE_TRACES].map((m) => m.id);
    markerElements.current.forEach((el, id) => applyOpeningMarkerState(el, ids.indexOf(id), openingMarkerReveal));
  }, [openingMarkerReveal, species]);

  useEffect(() => {
    markerElements.current.forEach((el, id) => {
      if (id === featuredHoverId) el.dataset["featuredHover"] = "on";
      else el.removeAttribute("data-featured-hover");
    });
  }, [featuredHoverId, globeReady]);

  // Manual input wins over a Featured flight, but never alters Opening focus.
  useEffect(() => {
    const g = ref.current;
    if (!globeReady || !g) return;
    const controls = g.controls();
    const interrupt = () => {
      if (!liveFocus.current?.source) return;
      cancelledHoverId.current = liveFocus.current.id;
      if (hoverFlight.current) {
        const current = g.pointOfView();
        g.pointOfView(current, 0);
        hoverFlight.current = false;
      }
    };
    controls.addEventListener("start", interrupt);
    return () => controls.removeEventListener("start", interrupt);
  }, [globeReady]);

  // Refine the existing surface and shell, not the texture's blue channel.
  useEffect(() => {
    const g = ref.current;
    if (!globeReady || !g) return;
    const color = getComputedStyle(wrap.current ?? document.documentElement).getPropertyValue('--earth-rim-light').trim() || atmosphereColor;
    setAtmosphereColor(color);
    const applyAmbient = () => {
      for (const light of g.lights()) {
        if (light.type === "AmbientLight") light.intensity = Math.PI * getEarthStyle().ambient;
      }
    };
    applyAmbient();
    const restorers: (() => void)[] = [onEarthStyle(applyAmbient)];
    g.scene?.().traverse((object) => {
      if ('material' in object) restorers.push(applyEarthMaterial(object.material, color));
    });
    const scene = g.scene?.();
    if (scene) restorers.push(addEarthRim(scene, color));
    return () => restorers.forEach((restore) => restore());
  }, [globeReady]);

  useEffect(() => {
    if (!globeReady) return;
    const frame = requestAnimationFrame(() => {
      const scene = ref.current?.scene?.();
      if (scene) refineEarthAtmosphere(scene);
    });
    return () => cancelAnimationFrame(frame);
  }, [globeReady, atmosphereColor]);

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
      setSize((previous) => retainPositiveSize(previous, e.contentRect.width, e.contentRect.height)),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const globe = ref.current;
    if (!globeReady || !globe) return;
    const renderer = globe.renderer();
    const canvas = renderer.domElement;
    // Acquire while healthy: getExtension can return null after context loss.
    const recoveryExtension = renderer.getContext().getExtension("WEBGL_lose_context");
    let restoreTimer: ReturnType<typeof setTimeout> | undefined;
    const lost = (event: Event) => {
      event.preventDefault();
      globe.pauseAnimation();
      onContextLostChange?.(true);
      // One recovery request per loss, never a renderer remount/retry loop.
      clearTimeout(restoreTimer);
      restoreTimer = setTimeout(() => recoveryExtension?.restoreContext(), 1000);
    };
    const restored = () => {
      clearTimeout(restoreTimer);
      // Three's earlier listener rebuilds GPU state; resume the same globe.
      globe.resumeAnimation();
      onContextLostChange?.(false);
    };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    return () => {
      clearTimeout(restoreTimer);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
    };
  }, [globeReady, onContextLostChange]);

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
      enabled: boolean;
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Globe radius is 100. Keep the full sphere recognisable at both extremes;
    // narrow screens need more distance to fit the whole Earth.
    const fit = globeFitDistance(size.w, size.h, (g.camera() as PerspectiveCamera).fov, fitMode);
    c.minDistance = Math.max(150, fit * 0.65);
    c.maxDistance = fit * 2;
    c.enableDamping = true;
    c.autoRotate = !showMarkers && !reduced;
    c.autoRotateSpeed = 0.35;
    c.enabled = openingMarkerReveal === null;
  }, [showMarkers, fitMode, size.w, size.h, globeReady, openingMarkerReveal]);

  // One-shot automatic Kauaʻi preview after a naturally completed Opening.
  // Waits only for the Kauaʻi marker itself to be visible — the remaining
  // markers keep their existing background reveal. Never re-fires from
  // rerenders: the nonce changes only on a new natural completion.
  useEffect(() => {
    // Readiness-based: do not wait for all 15 markers (openingMarkerReveal === null);
    // tryShow below fires as soon as the Kauaʻi marker itself is visible.
    if (!autoPreviewNonce) consumedAutoPreview.current = 0;
    if (!autoPreviewNonce || !globeReady || !showMarkers || selectedId || consumedAutoPreview.current === autoPreviewNonce) return;
    let frame = 0;
    let active = true;
    let shown = false;
    let lifetime: ReturnType<typeof openingPreviewLifetime> | undefined;
    const start = Date.now();
    const hideAuto = () => {
      const el = markerElements.current.get("kauai-oo");
      if (el?.dataset["autoPreview"] !== "on") return;
      el.dataset["autoPreview"] = "closing";
      markerPreview.current.get("kauai-oo")?.hide();
    };
    const tryShow = () => {
      if (!active || shown) return;
      const el = markerElements.current.get("kauai-oo");
      const rect = el?.querySelector("button")?.getBoundingClientRect();
      const preview = markerPreview.current.get("kauai-oo");
      const root = wrap.current;
      if (el && preview && root && el.dataset["openingReveal"] !== "hidden" && el.style.opacity !== "0" && rect && rect.width > 0) {
        shown = true;
        consumedAutoPreview.current = autoPreviewNonce;
        // Faster fade for the automatic preview only; manual hover cards keep
        // their existing timing through the shared show() closure.
        el.dataset["autoPreview"] = "on";
        preview.show();
        lifetime = openingPreviewLifetime(el, root, hideAuto, ref.current?.controls());
        dismissAutoPreview.current = lifetime.dismiss;
        onAutoPreviewShown?.();
        return;
      }
      if (Date.now() - start < 4000) frame = window.requestAnimationFrame(tryShow);
    };
    frame = window.requestAnimationFrame(tryShow);
    return () => {
      active = false;
      window.cancelAnimationFrame(frame);
      lifetime?.dispose();
      dismissAutoPreview.current = null;
      if (shown) hideAuto();
    };
  }, [autoPreviewNonce, globeReady, showMarkers, selectedId, onAutoPreviewShown]);

  useEffect(() => {
    if (featuredHoverId || focus?.source === "featured-hover") dismissAutoPreview.current?.();
  }, [featuredHoverId, focus]);

  // Archive Peek uses the same preview closures, only after the existing POV
  // flight actually reaches its target. Dismissal consumes this request; no
  // timer, resize, or marker visibility change can reopen it.
  useEffect(() => {
    if (archivePreviewRequestId === null || !globeReady || !showMarkers) return;
    const request = liveFocus.current;
    if (request?.source !== "archive-peek" || request.id !== archivePreviewRequestId) return;
    let frame = 0;
    let cancelled = false;
    let shown = false;
    const started = Date.now();
    const id = request.species.id;
    const dismiss = () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      if (hoverFlight.current && appliedFocusId.current === request.id) {
        const g = ref.current;
        if (g) g.pointOfView(g.pointOfView(), 0);
        hoverFlight.current = false;
      }
      if (shown) {
        markerPreview.current.get(id)?.hide();
        const el = markerElements.current.get(id);
        if (el === pinnedTrace) closePinned();
        el?.removeAttribute("data-archive-preview");
      }
    };
    const down = (event: Event) => {
      const el = markerElements.current.get(id);
      if (shown && event.target instanceof Node && el?.contains(event.target)) return;
      dismiss();
    };
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") dismiss(); };
    const controls = ref.current?.controls();
    const check = () => {
      if (cancelled || shown || cancelledHoverId.current === request.id) return;
      const g = ref.current;
      const el = markerElements.current.get(id);
      const pov = g?.pointOfView();
      const lngDelta = pov ? Math.abs(((pov.lng - request.species.anchor.lng + 540) % 360) - 180) : Infinity;
      const rect = el?.querySelector("button")?.getBoundingClientRect();
      if (appliedFocusId.current === request.id && pov && Math.abs(pov.lat - (request.species.anchor.lat - 4)) < 0.05 && lngDelta < 0.05 && el && el.style.opacity !== "0" && rect && rect.width > 0) {
        shown = true;
        hoverFlight.current = false;
        clearPendingHides();
        markerPreview.current.forEach((preview) => preview.hide());
        closePinned();
        el.dataset["archivePreview"] = "on";
        markerPreview.current.get(id)?.show();
        const card = el.querySelector<HTMLElement>(".ea-preview, .ea-trace-card");
        if (card && el.classList.contains("ea-trace")) {
          card.style.setProperty("--ea-preview-shift-x", "0px");
          card.style.setProperty("--ea-preview-shift-y", "0px");
          frame = window.requestAnimationFrame(() => {
            if (cancelled) return;
            const b = card.getBoundingClientRect();
            card.style.setProperty("--ea-preview-shift-x", `${edgeClampShift(b.left, b.right, window.innerWidth)}px`);
            card.style.setProperty("--ea-preview-shift-y", `${edgeClampShift(b.top, b.bottom, window.innerHeight)}px`);
          });
        }
        return;
      }
      if (Date.now() - started < 6000) frame = window.requestAnimationFrame(check);
    };
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("keydown", key, true);
    controls?.addEventListener("start", dismiss);
    frame = window.requestAnimationFrame(check);
    return () => {
      dismiss();
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("keydown", key, true);
      controls?.removeEventListener("start", dismiss);
    };
  }, [archivePreviewRequestId, globeReady, showMarkers]);

  // Fly only for a new explicit request; pending requests run once the globe is ready.
  useEffect(() => {
    const g = ref.current;
    if (!globeReady || !g || size.w <= 0 || size.h <= 0) return;
    // No container tween competes with this flight. Debounce resize bursts,
    // preserving the live orientation and relative zoom rather than refocusing.
    const timer = window.setTimeout(() => {
      const fit = globeFitDistance(size.w, size.h, (g.camera() as PerspectiveCamera).fov, fitMode);
      const previous = cameraState.current;
      const newFocus = focus && appliedFocusId.current !== focus.id;
      const reset = !previous || previous.defaultId !== defaultViewId;
      const pov = g.pointOfView();
      if (newFocus) {
        appliedFocusId.current = focus.id;
        if (focus.source && cancelledHoverId.current === focus.id) return;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        // globe.gl ends its old tween at the old destination. Snapshot/reset
        // first so a hover retarget starts at the live pose, without that jump.
        if (hoverFlight.current) g.pointOfView(pov, 0);
        hoverFlight.current = !!focus.source;
        g.pointOfView({ lat: focus.species.anchor.lat - 4, lng: focus.species.anchor.lng, altitude: hoverFlight.current ? pov.altitude : fit / 100 - 1 }, reduced ? 0 : 1800);
      } else if (reset || previous.fit !== fit) {
        const distance = reset ? fit : resizedGlobeDistance((pov.altitude + 1) * 100, previous.fit, fit);
        // Explicit default requests restore the reference composition
        // (Africa / Europe / Asia facing); resize keeps the live orientation.
        g.pointOfView(reset ? { lat: 14, lng: 20, altitude: distance / 100 - 1 } : { ...pov, altitude: distance / 100 - 1 }, 0);
      }
      cameraState.current = { fit, defaultId: defaultViewId };
    }, 120);
    return () => window.clearTimeout(timer);
  }, [focus, defaultViewId, fitMode, globeReady, size.w, size.h]);

  const markers = useMemo<(Species | ArchiveTrace)[]>(
    () => (showMarkers ? [...species, ...ARCHIVE_TRACES] : []),
    [showMarkers, species],
  );

  // Mode/selection changes can remove marker DOM without pointerleave.
  useEffect(() => {
    clearPendingHides();
    markerPreview.current.forEach((preview) => preview.hide());
    closePinned();
    hoverTrace = null;
    openPreview.current = null;
    wrap.current?.removeAttribute("data-focus");
  }, [showMarkers, selectedId]);

  // Pinned archive-trace card: close on outside pointer or Escape.
  useEffect(() => {
    const root = wrap.current;
    const down = (e: PointerEvent) => {
      if (pinnedTrace && !pinnedTrace.contains(e.target as Node)) closePinned();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && pinnedTrace) {
        e.stopPropagation();
        const b = pinnedTrace.querySelector("button");
        closePinned();
        b?.focus();
      }
    };
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("keydown", key, true);
    return () => {
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("keydown", key, true);
      closePinned();
      clearPendingHides();
      markerPreview.current.forEach((preview) => preview.hide());
      openPreview.current = null;
      hoverTrace = null;
      root?.removeAttribute("data-focus");
    };
  }, []);

  const createMarker = useCallback((d: object) => {
            const decorate = (el: HTMLElement) => {
              const id = (d as Species | ArchiveTrace).id;
              const index = [...species, ...ARCHIVE_TRACES].findIndex((m) => m.id === id);
              el.dataset["openingMarker"] = id;
              if (hoverMarker.current === id) el.dataset["featuredHover"] = "on";
              applyOpeningMarkerState(el, index, openingCount.current);
              markerElements.current.set(id, el);
              return el;
            };
            if ((d as ArchiveTrace).kind === "archive-record") return decorate(traceElement(d as ArchiveTrace, (preview) => markerPreview.current.set((d as ArchiveTrace).id, preview)));
            const s = d as Species;
            const el = document.createElement("div");
            el.className = "ea-marker";
            el.dataset["selected"] = String(selectedId === s.id);
            el.innerHTML = `
              <button type="button" aria-label="Open story: ${s.commonName}, ${s.status.toLowerCase()}, ${s.preview.region}" class="ea-marker-btn">
                <span class="ea-marker-pulse"></span>
                <span class="ea-marker-dot"></span>
              </button>
              <div class="ea-preview" aria-hidden="true">
                <span class="ea-preview-name"></span>
                <span class="ea-preview-place"></span>
                <span class="ea-preview-date"></span>
              </div>`;
            const btn = el.querySelector("button");
            if (!btn) return decorate(el);
            const set = (sel: string, t: string) => {
              const n = el.querySelector(sel);
              if (n) n.textContent = t;
            };
            const photo = MARKER_PHOTOS[s.id];
            const card = el.querySelector<HTMLElement>(".ea-preview");
            if (photo && card) {
              const img = document.createElement("img");
              img.src = photo.src;
              img.alt = "";
              img.decoding = "async";
              img.loading = "lazy";
              if (photo.width) img.style.width = `${photo.width}px`;
              card.prepend(img);
              el.dataset["photo"] = "true";
            }
            set(".ea-preview-name", s.commonName);
            set(".ea-preview-place", photo?.place ?? "");
            set(".ea-preview-date", photo?.date ?? "");
            const show = () => {
              hold.cancel();
              if (!el.isConnected) return;
              if (el.dataset["autoPreview"] === "closing") el.removeAttribute("data-auto-preview");
              if (openPreview.current === el && el.dataset["preview"] === "on") return;
              if (openPreview.current && openPreview.current !== el) openPreview.current.dataset["preview"] = "off";
              const r = btn.getBoundingClientRect();
              const W = window.innerWidth;
              const H = window.innerHeight;
              // Flip away from viewport edges so the card stays on screen and off the marker.
              el.dataset["side"] = r.left + 340 > W ? "left" : "right";
              el.dataset["vert"] = r.top < 190 ? "below" : r.bottom + 190 > H ? "above" : "mid";
              el.dataset["preview"] = "on";
              openPreview.current = el;
              // Focus decorates markers only, never the Earth canvas.
              wrap.current?.setAttribute("data-focus", "on");
              if (card) {
                // Narrow-viewport edge guard: keep the whole card on screen.
                card.style.setProperty("--ea-preview-shift-x", "0px");
                card.style.setProperty("--ea-preview-shift-y", "0px");
                requestAnimationFrame(() => {
                  if (el.dataset["preview"] !== "on") return;
                  const b = card.getBoundingClientRect();
                  card.style.setProperty("--ea-preview-shift-x", `${edgeClampShift(b.left, b.right, window.innerWidth)}px`);
                  card.style.setProperty("--ea-preview-shift-y", `${edgeClampShift(b.top, b.bottom, window.innerHeight)}px`);
                });
              }
            };
            const hide = () => {
              if (el.dataset["autoPreview"] === "on" && dismissAutoPreview.current) {
                dismissAutoPreview.current();
                return;
              }
              el.dataset["preview"] = "off";
              if (openPreview.current === el || !openPreview.current) {
                wrap.current?.removeAttribute("data-focus");
              }
              if (openPreview.current === el) openPreview.current = null;
            };
            const hold = holdController(hide);
            btn.addEventListener("pointerenter", (e) => {
              if (e.pointerType === "mouse") show();
            });
            btn.addEventListener("pointerleave", (e) => {
              if (el.dataset["autoPreview"] === "on") return;
              if (e.pointerType === "mouse") hold.later();
              else hide();
            });
            if (card) {
              card.addEventListener("pointerenter", (e) => {
                if (e.pointerType === "mouse" && el.dataset["preview"] === "on") hold.cancel();
              });
              card.addEventListener("pointerleave", (e) => {
                if (el.dataset["autoPreview"] === "on") return;
                if (e.pointerType === "mouse" && el.dataset["preview"] === "on") hold.later();
              });
              card.addEventListener("pointerdown", (e) => e.stopPropagation());
              // Whole card enters the encounter (links inside keep their own destination).
              card.addEventListener("click", (e) => {
                e.stopPropagation();
                if ((e.target as HTMLElement).closest("a")) return;
                hold.cancel();
                hide();
                onSelectRef.current(s);
              });
            }
            btn.addEventListener("focus", () => {
              if (btn.matches(":focus-visible")) show();
            });
            btn.addEventListener("blur", () => { if (el.dataset["autoPreview"] !== "on") hide(); });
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
            markerPreview.current.set(s.id, { show, hide });
            return decorate(el);
  }, [species, selectedId]);

  return (
    <div ref={wrap} data-earth={fitMode} className="ea-globe-wrap absolute inset-0">
      {size.w > 0 && (
        <Globe
          ref={ref}
          width={size.w}
          height={size.h}
          backgroundColor="rgba(0,0,0,0)"
          globeImageUrl={texOk ? TEXTURE : null}
          bumpImageUrl={texOk ? BUMP : null}
          showAtmosphere
          atmosphereColor={atmosphereColor}
          atmosphereAltitude={0.075}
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
            if (!visible && el === pinnedTrace) closePinned();
            (el.querySelector("button") as HTMLButtonElement | null)?.setAttribute(
              "tabindex",
              visible ? "0" : "-1",
            );
          }}
          htmlElement={createMarker}
        />
      )}
    </div>
  );
}
