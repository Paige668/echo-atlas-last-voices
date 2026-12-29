import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { SPECIES, type Species } from "@/data/species";
import { SpeciesEncounter } from "./SpeciesEncounter";
import { OpeningExperience } from "./OpeningExperience";
import { hasSeenOpening, markOpeningSeen, onOpeningResume, OPENING_JOURNEY_MS } from "@/lib/opening-state";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, ChevronRight, Move, Play } from "lucide-react";
import { ArchiveReader, READER_RECORDS } from "./ArchiveReader";
import { ChapterSwitcher } from "./ChapterSwitcher";
import { LivingVoices } from "./LivingVoices";
import echoAtlasLogo from "@/assets/echo-atlas-logo-light-v2.png";

const EarthGlobe = lazy(() => import("./EarthGlobe"));

type Mode = "landing" | "exploring";

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function AtlasHome() {
  const [mode, setMode] = useState<Mode>("landing");
  const [opening, setOpening] = useState<"checking" | "active" | "fading" | "closed">("checking");
  const [openingMarkerReveal, setOpeningMarkerReveal] = useState<number | null>(0);
  const home = useRef<HTMLElement>(null);
  const header = useRef<HTMLElement>(null);
  const message = useRef<HTMLElement>(null);
  const helpers = useRef<HTMLElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const cta = useRef<HTMLDivElement>(null);
  // Landing CTA: stable focus target whenever the stories rail does not exist.
  const beginExploring = useRef<HTMLButtonElement>(null);
  const journeyStarted = useRef(false);
  const [defaultViewId, setDefaultViewId] = useState(0);
  // Nonce > 0 requests the Kauaʻi marker preview once; only a naturally
  // completed Opening journey increments it (never Skip/Escape/recovery).
  const [autoPreview, setAutoPreview] = useState(0);
  const [openingPreviewShown, setOpeningPreviewShown] = useState(false);
  const [openingStoriesVisible, setOpeningStoriesVisible] = useState(false);
  const openingVisible = opening === "active" || opening === "fading";
  const openingRef = useRef(opening);
  openingRef.current = opening;
  const onOpeningPreviewShown = useCallback(() => {
    if (openingRef.current === "fading") setOpeningPreviewShown(true);
  }, []);
  useEffect(() => {
    if (opening !== "fading" || !openingPreviewShown) return;
    const timer = window.setTimeout(() => setOpeningStoriesVisible(true), 400);
    return () => window.clearTimeout(timer);
  }, [opening, openingPreviewShown]);
  const [selected, setSelected] = useState<Species | null>(null);
  const [living, setLiving] = useState(false);
  // Living Voices keyboard focus: remember the activating control, restore it
  // on close, and fall back to the landing CTA when it is gone or unfocusable.
  const livingTrigger = useRef<HTMLElement | null>(null);
  const livingWasOpen = useRef(false);
  const openLiving = useCallback(() => {
    livingTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setLiving(true);
  }, []);
  const closeLiving = useCallback(() => setLiving(false), []);
  useEffect(() => {
    if (living) { livingWasOpen.current = true; return; }
    if (!livingWasOpen.current) return;
    livingWasOpen.current = false;
    const trigger = livingTrigger.current;
    if (trigger?.isConnected && !trigger.closest("[inert]")) {
      trigger.focus({ preventScroll: true });
      if (document.activeElement === trigger) return;
    }
    if (beginExploring.current) { beginExploring.current.focus({ preventScroll: true }); return; }
    document.querySelector<HTMLElement>(".ea-chapter-trigger")?.focus({ preventScroll: true });
  }, [living]);
  const [ready, setReady] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [texError, setTexError] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const exploring = mode === "exploring";
  const [hoveredStory, setHoveredStory] = useState<string | null>(null);
  const [focusReq, setFocusReq] = useState<{ species: { id: string; anchor: { lat: number; lng: number } }; id: number; source?: "featured-hover" | "archive-peek" } | null>(null);
  const focusSequence = useRef(0);
  const requestFocus = useCallback((s: Species | undefined) => {
    if (s) setFocusReq({ species: s, id: ++focusSequence.current });
  }, []);
  const choose = useCallback(
    (s: Species) => {
      setHoveredStory(null);
      setSelected(s);
      requestFocus(s);
    },
    [requestFocus],
  );

  useEffect(() => setWebgl(hasWebGL()), []);
  const onReady = useCallback(() => {
    setReady(true);
  }, []);
  const onTexErr = useCallback(() => setTexError(true), []);
  const resetExploring = useCallback(() => {
    setHoveredStory(null);
    setFocusReq(null);
    setDefaultViewId(id => id + 1);
  }, []);
  // Browse All 15 reader: index survives an Encounter opened from it.
  const [readerIndex, setReaderIndex] = useState<number | null>(null);
  const readerReturn = useRef(false);
  const browseArchive = useRef<HTMLButtonElement>(null);
  const readerWasVisible = useRef(false);
  // "View on Globe": the reader is hidden (index kept) while the Earth focuses.
  const [peek, setPeek] = useState(false);
  const peekVisible = peek && exploring && readerIndex !== null && !selected && !living && opening === "closed";
  const peekBack = useRef<HTMLButtonElement>(null);
  const readerVisible = exploring && !selected && readerIndex !== null && !peek;
  useLayoutEffect(() => {
    // Restore only on dismissal, not on story or Globe Peek handoffs.
    if (readerWasVisible.current && !readerVisible && readerIndex === null) browseArchive.current?.focus({ preventScroll: true });
    readerWasVisible.current = readerVisible;
  }, [readerVisible, readerIndex]);
  const viewOnGlobe = useCallback((r: { id: string; anchor: { lat: number; lng: number } }) => {
    setHoveredStory(null);
    setPeek(true);
    setFocusReq({ species: { id: r.id, anchor: r.anchor }, id: ++focusSequence.current, source: "archive-peek" });
  }, []);
  const backToArchive = useCallback(() => { setPeek(false); setFocusReq(null); }, []);
  useEffect(() => {
    if (!peek) return;
    peekBack.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); backToArchive(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [peek, backToArchive]);

  const close = useCallback(() => {
    if (!readerReturn.current) setReaderIndex(null);
    readerReturn.current = false;
    setSelected(null);
    resetExploring();
  }, [resetExploring]);
  useEffect(() => { if (!exploring) { setReaderIndex(null); setPeek(false); readerReturn.current = false; } }, [exploring]);
  // Optional replay: restart the cinematic Opening from the invitation,
  // regardless of ea_opening_seen; first-visit behavior is unchanged.
  const replayOpening = useCallback(() => {
    journeyStarted.current = false;
    setFocusReq(null);
    setSelected(null);
    setAutoPreview(0);
    setOpeningPreviewShown(false);
    setOpeningStoriesVisible(false);
    setMode("landing");
    setOpeningMarkerReveal(0);
    setOpening("active");
  }, []);
  // This route is client-rendered. Resolve storage before the first paint,
  // without a speculative modal or browser-storage reads during render.
  useLayoutEffect(() => {
    try {
      const seen = hasSeenOpening(window.localStorage);
      setOpeningMarkerReveal(seen ? null : 0);
      setOpening(seen ? "closed" : "active");
    } catch {
      setOpening("active");
    }
  }, []);
  const completeOpening = useCallback((natural = false) => {
    if (!journeyStarted.current) resetExploring();
    try { markOpeningSeen(window.localStorage); } catch { /* Storage may be unavailable. */ }
    // Natural completion keeps the early preview request; Skip/Escape/recovery
    // cancel it so an already-shown automatic card is dismissed.
    if (!natural) setAutoPreview(0);
    setMode("exploring");
    setOpeningMarkerReveal(null);
    setOpening("closed");
  }, [resetExploring]);
  // Readiness-based handoff: the moment the Kauaʻi marker lights during the
  // journey (reveal count 2), request the automatic preview instead of waiting
  // for all 15 markers. Only the fading journey is eligible — never Skip,
  // Escape, "Explore without sound", or B01 recovery.
  const handleMarkerReveal = useCallback((count: number | null) => {
    setOpeningMarkerReveal(count);
    if (count !== null && count >= 2) {
      setAutoPreview((n) => (openingRef.current === "fading" && n === 0 ? n + 1 : n));
    }
  }, []);
  // "Explore without sound": skip the narrative entirely and land on the
  // normal homepage (landing mode), marking the Opening as seen.
  const exitOpeningToLanding = useCallback(() => {
    try { markOpeningSeen(window.localStorage); } catch { /* Storage may be unavailable. */ }
    setMode("landing");
    setOpeningMarkerReveal(null);
    setOpening("closed");
  }, []);
  // Final beat: reveal the already-mounted Earth beneath the fading overlay.
  const beginOpeningFade = useCallback(() => {
    journeyStarted.current = true;
    requestFocus(SPECIES[0]);
    setOpeningMarkerReveal(0);
    setMode("exploring");
    setOpening((prev) => prev === "closed" ? prev : "fading");
  }, [requestFocus]);
  // Independent handoff guard: only automatic journey/fade is eligible.
  // Invitation and Voice deliberately have no timeout.
  useEffect(() => {
    if (opening !== "fading") return;
    const deadline = Date.now() + OPENING_JOURNEY_MS + 1000;
    const recover = () => { if (Date.now() >= deadline) completeOpening(); };
    const timer = window.setTimeout(recover, OPENING_JOURNEY_MS + 1000);
    const removeResume = onOpeningResume(recover);
    return () => { window.clearTimeout(timer); removeResume(); };
  }, [opening, completeOpening]);
  const openingFinished = useRef(false);
  useEffect(() => {
    if (opening === "active") openingFinished.current = true;
    if (opening !== "closed" || !openingFinished.current) return;
    openingFinished.current = false;
    // Exploring keeps its Featured Stories rail; a landing exit ("Explore
    // without sound", replay) has no rail, so restore the primary CTA instead.
    const storiesButton = home.current?.querySelector<HTMLElement>(".ea-stories button");
    if (storiesButton) storiesButton.focus({ preventScroll: true });
    else beginExploring.current?.focus({ preventScroll: true });
  }, [opening]);

  // Reserve the actual chrome height, including wrapped touch controls. Keep
  // the same measured stage under the Opening and while an Encounter is open.
  useLayoutEffect(() => {
    const el = home.current;
    if (!el) return;
    const measure = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const mobile = w < 768;
      // Tablet Landing: stack text above the Earth in portrait or narrow
      // widths; in landscape keep text left and give the globe a measured,
      // disjoint region to the right of the message column.
      const tabletLanding = !exploring && opening === "closed" && w >= 768 && w < 1200;
      const stackedTablet = tabletLanding && (w < 900 || h >= w);
      el.toggleAttribute("data-tablet-stack", stackedTablet);
      const top = !exploring && mobile ? message.current?.getBoundingClientRect().bottom : header.current?.getBoundingClientRect().bottom;
      // Exploring: wide layouts reserve only the bottom hint (the stories
      // list sits on the left); narrow layouts stack the list at the bottom.
      const bottom = exploring
        ? (w < 900 ? helpers.current?.getBoundingClientRect().top : hint.current?.getBoundingClientRect().top)
        : mobile ? cta.current?.getBoundingClientRect().top : undefined;
      // Wide Exploring lets the Earth run behind the thin header and the hint
      // pill so the sphere carries the frame; a wrapped header keeps its full
      // measured reserve, and touch controls always keep theirs.
      const headerReserve = (top ?? 64) + 8;
      const wide = exploring && w >= 900;
      // Wide Exploring (and Archive Peek) hands the Earth the whole viewport:
      // the thin header and the hint pill already float over the sphere, so no
      // chrome reserve is taken from the fitted sphere.
      el.style.setProperty("--globe-top", `${peekVisible && wide ? (headerReserve > 124 ? headerReserve : 0) : stackedTablet ? (message.current?.getBoundingClientRect().bottom ?? 116) + 24 : wide ? (headerReserve > 124 ? headerReserve : 0) : exploring || mobile ? headerReserve : 0}px`);
      el.style.setProperty("--globe-bottom", `${peekVisible ? (w < 900 ? 64 : 0) : bottom === undefined ? 0 : wide ? 0 : Math.max(0, h - bottom + 12)}px`);
      const msgRight = message.current?.getBoundingClientRect().right;
      el.style.setProperty("--globe-left", `${tabletLanding && !stackedTablet && msgRight ? msgRight + 24 : 520}px`);
    };
    const observer = new ResizeObserver(measure);
    [el, header.current, message.current, helpers.current, hint.current, cta.current].forEach(node => { if (node) observer.observe(node); });
    window.addEventListener("resize", measure);
    measure();
    return () => { observer.disconnect(); window.removeEventListener("resize", measure); };
  }, [exploring, opening, peekVisible]);

  return (
    <>
    <main ref={home} inert={openingVisible || living} aria-hidden={openingVisible || living ? true : undefined} data-opening-stories={openingStoriesVisible || undefined} data-tablet-landing={!exploring && opening === "closed" || undefined} data-exploring={exploring || undefined} data-archive-peek={peekVisible || undefined} data-opening-journey={opening === "fading" || undefined} className={`ea-home relative h-dvh w-full overflow-hidden bg-atmosphere text-foreground${openingVisible ? " ea-opening-underlay ea-opening-underlay-globe" : ""}`}>
      {/* Globe stage: right on desktop, upper area on mobile */}
      <div
        inert={readerVisible} aria-hidden={readerVisible || undefined}
        className={`ea-globe-stage absolute inset-x-0 ${
          exploring ? "md:left-[380px]" : "md:left-[30%]"
        }`}
      >
        {webgl && (
          <Suspense fallback={null}>
            <EarthGlobe
              species={SPECIES}
              showMarkers={exploring}
              openingMarkerReveal={openingMarkerReveal}
              autoPreviewNonce={autoPreview}
              onAutoPreviewShown={onOpeningPreviewShown}
              archivePreviewRequestId={peek && !selected && !openingVisible ? focusReq?.id ?? null : null}
              focus={exploring ? focusReq : null}
              defaultViewId={defaultViewId}
              selectedId={selected?.id ?? null}
              featuredHoverId={exploring && !openingVisible && !selected && !living ? (readerIndex === null ? hoveredStory : peek ? READER_RECORDS[readerIndex]?.id ?? null : null) : null}
              onSelect={choose}
              onReady={onReady}
              onTextureError={onTexErr}
              onContextLostChange={setContextLost}
            />
          </Suspense>
        )}
        {webgl && (!ready || contextLost) && (
          <div role="status" className="pointer-events-none absolute inset-0 grid place-items-center">
            <div className="flex flex-col items-center gap-4 text-muted-foreground">
              <div className="h-40 w-40 animate-pulse rounded-full bg-atmos/40" />
              <span className="text-xs uppercase tracking-[0.3em]">{contextLost ? "Restoring Earth…" : "Loading Earth…"}</span>
            </div>
          </div>
        )}
        {webgl === false && (
          <div className="absolute inset-0 grid place-items-center p-8 text-center">
            <div className="max-w-sm">
              <p className="text-xs uppercase tracking-[0.3em] text-gold">Simplified view</p>
              <p className="mt-3 text-muted-foreground">
                Your browser can't display the interactive 3D Earth. You can still open the species
                stories below.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Header */}
      <header ref={header} inert={readerVisible} aria-hidden={readerVisible || undefined} className="relative z-20 flex items-center justify-between px-6 py-5 md:px-12 md:py-8">
        <span className="shrink-0">
          <img src={echoAtlasLogo} alt="Echo Atlas" width={1521} height={259} className="block h-auto w-[98px] md:w-[125px]" />
        </span>
        <nav className="flex items-center gap-5 text-xs uppercase tracking-[0.25em] text-muted-foreground">
          <ChapterSwitcher onLivingVoices={openLiving} />
          <span className="ea-header-divider" aria-hidden="true" />
          <button
            onClick={replayOpening}
            className="ea-replay min-h-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <span className="ea-replay-circle" aria-hidden="true">
              <Play className="ea-replay-play" />
            </span>
            <span className="ea-replay-label">Replay<span className="ea-replay-label-rest"> Opening</span></span>
          </button>
        </nav>
      </header>

      {/* Message */}
      {!exploring && (
        <section ref={message} className="ea-home-message relative z-20 px-6 md:absolute md:left-12 md:top-1/2 md:max-w-md md:-translate-y-1/2 md:px-0">
          <div className="animate-fade-up">
          <h1 className="font-display text-4xl leading-[1.05] md:text-6xl">
            Where lost voices still <span className="ea-home-echo">echo</span>.
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground md:text-base">
            An interactive memorial atlas of extinct species, tracing lost lives
            through place, story, and evidence.
          </p>
          </div>
          <div ref={cta} className="ea-home-cta fixed inset-x-0 bottom-8 flex justify-center md:static md:block">
          <Button
            ref={beginExploring}
            onClick={() => {
              setMode("exploring");
              resetExploring();
            }}
            className="min-h-12 rounded-full px-8 py-3 text-sm font-semibold tracking-wide transition-transform hover:scale-[1.03] md:mt-8"
          >
            Begin Exploring
          </Button>
          </div>
        </section>
      )}

      {/* Exploring helpers: vertical Featured Stories cards + separate Back + hint */}
      {exploring && (
        <>
          <aside
            ref={helpers}
            data-opening-revealed={openingStoriesVisible || undefined}
            inert={!!selected || peek || readerVisible}
            aria-hidden={selected || peek || readerVisible ? true : undefined}
            className={`ea-stories absolute z-20${selected || peek ? " invisible" : ""}`}
          >
            <h2 className="ea-stories-heading">Featured Stories</h2>
            <nav aria-label="Featured Stories" className="ea-stories-list" data-active-story={hoveredStory ?? undefined} onPointerLeave={() => setHoveredStory(null)}>
              {SPECIES.map((s) => (
                <Button
                  variant="ghost"
                  key={s.id}
                  data-expanded={hoveredStory === s.id || undefined}
                  onPointerEnter={(event) => {
                    if (event.pointerType !== "mouse" || openingVisible || selected || peek || !window.matchMedia("(min-width: 900px) and (hover: hover) and (pointer: fine)").matches) return;
                    setHoveredStory(s.id);
                    setFocusReq({ species: s, id: ++focusSequence.current, source: "featured-hover" });
                  }}
                  onClick={() => choose(s)}
                  aria-label={`Open story: ${s.commonName}, ${s.status.toLowerCase()}, ${s.preview.region}`}
                  className="ea-stories-item"
                >
                  <img src={s.thumbnail.src} alt="" className="ea-stories-thumb" loading="lazy" />
                  <span className="ea-stories-text">
                    <span className="ea-stories-name">{s.commonName}</span>
                    <span className="ea-stories-region">{s.preview.region}</span>
                  </span>
                  <ChevronRight className="ea-stories-chevron" aria-hidden="true" />
                </Button>
              ))}
            </nav>
            <button
              ref={browseArchive}
              onClick={() => { setHoveredStory(null); setReaderIndex(readerIndex ?? 0); }}
              className="ea-browse-archive"
              aria-haspopup="dialog"
            >
              <BookOpen className="ea-browse-archive-icon" aria-hidden="true" />
              <span>Browse Archive</span>
              <ChevronRight className="ea-browse-archive-chevron" aria-hidden="true" />
              <span className="ea-browse-archive-tip" aria-hidden="true">Explore all 15 records, at your own pace.</span>
            </button>
          </aside>
          <p ref={hint} inert={readerVisible} aria-hidden={readerVisible || undefined} className={`ea-globe-hint absolute z-20 whitespace-nowrap rounded-full border border-border px-5 py-2 text-xs tracking-wide text-muted-foreground${selected || peek ? " invisible" : ""}`}>
            <Move className="ea-globe-hint-icon" aria-hidden="true" />
            Drag to rotate · Scroll or pinch to zoom
          </p>
          <button
            inert={readerVisible} aria-hidden={readerVisible || undefined}
            onClick={() => { setHoveredStory(null); setMode("landing"); }}
            className={`ea-back-home-link${selected || peek ? " invisible" : ""}`}
          >
            <ArrowLeft className="ea-back-home-link-icon" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
        </>
      )}

      {texError && (
        <p role="alert" inert={readerVisible} aria-hidden={readerVisible || undefined} className="absolute right-6 top-20 z-20 text-xs text-muted-foreground">
          Earth imagery failed to load — showing a plain globe.
        </p>
      )}

      {exploring && !selected && readerIndex !== null && peek && (() => {
        const rec = READER_RECORDS[readerIndex];
        if (!rec) return null;
        const n = (v: number) => String(v).padStart(2, "0");
        return (
            <Button variant="ghost" ref={peekBack} className="ea-peek-back" onClick={backToArchive} title="Return to the same archive record">
              <ArrowLeft aria-hidden="true" /> Back to Archive · {n(readerIndex + 1)} / {n(READER_RECORDS.length)}
            </Button>
        );
      })()}

      {readerVisible && readerIndex !== null && (
        <ArchiveReader
          index={readerIndex}
          onViewOnGlobe={viewOnGlobe}
          onIndex={setReaderIndex}
          onClose={() => setReaderIndex(null)}
          onEnterStory={(s) => { readerReturn.current = true; choose(s); }}
        />
      )}

      {selected && <SpeciesEncounter key={selected.id} species={selected} onClose={close} />}

      <p inert={readerVisible} aria-hidden={readerVisible || undefined} className="absolute bottom-2 right-4 z-10 hidden text-[10px] text-muted-foreground/70 md:block">
        Earth imagery: NASA Blue Marble (public domain)
      </p>
    </main>
    {living && <LivingVoices onReturn={closeLiving} />}
    {openingVisible && <OpeningExperience storiesVisible={openingStoriesVisible} onComplete={completeOpening} onFading={beginOpeningFade} onExitToLanding={exitOpeningToLanding} onMarkerReveal={handleMarkerReveal} />}
    </>
  );
}
