import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { TimelineVisual } from "./TimelineVisual";
import { CornellArchiveStatus } from "./CornellArchiveStatus";
import { ArrowLeft, ArrowUpRight, ExternalLink, Maximize, Minimize, Minus, X } from "lucide-react";

// Official embed rendered at its native 640×510 and scaled uniformly to fit — no cropping, no inner scroll.
function FittedEmbed({ src, title, w, h, native }: { src: string; title: string; w: number; h: number; native?: boolean | undefined }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => { if (e) setScale(Math.min(e.contentRect.width / w, e.contentRect.height / h)); });
    ro.observe(el); return () => ro.disconnect();
  }, [w, h]);
  return <div ref={box} className="ea-tl-embed-box">
    <div style={{ width: w * scale, height: h * scale }} className="ea-tl-embed-frame">
      {scale > 0 && (native
        ? <iframe className="ea-tl-embed" src={src} title={title} allow="encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen style={{ width: "100%", height: "100%", transform: "none" }} />
        : <iframe className="ea-tl-embed" src={src} title={title} width={w} height={h} allowFullScreen style={{ width: w, height: h, transform: `scale(${scale})` }} />)}
    </div>
  </div>;
}
import type { Species, SourceRef } from "@/data/species";
import { Button } from "@/components/ui/button";
import { ArchiveFeature, ArchiveRecords } from "./ArchiveExhibit";
import { RemembranceBlock } from "./RemembranceBlock";
import { timelineFor } from "@/data/speciesTimelines";
import { THYLACINE_PHOTO_1928, THYLACINE_EXHIBIT_PHOTO } from "@/data/thylacineTimeline";
import { GEORGE_EXHIBIT_PHOTO, CC_BY_2 } from "@/data/georgeTimeline";

const REMEMBER_ENABLED = new Set(["kauai-oo", "thylacine", "lonesome-george"]);
const FILM_URL = "https://macaulaylibrary.org/asset/471766";
const COMPLETE_FILM_URL = "https://macaulaylibrary.org/asset/471756";
type Props = { species: Species; onClose: () => void };
type View = "exhibit" | "discover" | "remember" | "credits";
type ChapterId = Species["sections"][number]["id"];

function rovingKey<T extends string>(e: ReactKeyboardEvent, ids: T[], current: T, go: (id: T) => void) {
  const i = Math.max(0, ids.indexOf(current));
  let n = -1;
  if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % ids.length;
  else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + ids.length) % ids.length;
  else if (e.key === "Home") n = 0;
  else if (e.key === "End") n = ids.length - 1;
  const id = ids[n];
  if (n >= 0 && id !== undefined) { e.preventDefault(); go(id); }
}

function SourceList({ sources, label }: { sources: SourceRef[]; label: string }) {
  return <div className="mt-8 border-t border-border pt-5">
    <h4 className="text-xs text-muted-foreground">{label}</h4>
    <ul className="mt-3 space-y-2 text-sm">{sources.map(src => <li key={src.url}>
      <a href={src.url} target="_blank" rel="noreferrer" className="inline-flex items-start gap-2 text-foreground/85 underline decoration-border underline-offset-4 hover:text-gold">
        {src.label}<ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden /><span className="sr-only"> (opens in a new tab)</span>
      </a>
    </li>)}</ul>
  </div>;
}

export function SpeciesEncounter({ species, onClose }: Props) {
  const dialogRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const readingRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusRef = useRef<HTMLButtonElement>(null);
  const navRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const chRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [view, setView] = useState<View>("exhibit");
  const [focused, setFocused] = useState(false);
  const [cardHidden, setCardHidden] = useState(false);
  const collapseRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const [cardMore, setCardMore] = useState(false);
  const [mediaReady, setMediaReady] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [navigationReady, setNavigationReady] = useState(false);
  const firstChapter = species.sections[0]?.id ?? "life";
  const [chapter, setChapter] = useState<ChapterId>(firstChapter);
  const tl = timelineFor(species.id);
  const timeline = tl?.events ?? null;
  const [rawIdx, setTIdx] = useState(tl?.defaultIndex ?? 0);
  useEffect(() => { setTIdx(tl?.defaultIndex ?? 0); }, [species.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const tIdx = timeline ? Math.min(Math.max(0, rawIdx), timeline.length - 1) : 0;
  const [showDetail, setShowDetail] = useState(false);
  const isTimeline = view === "discover" && !!timeline;
  const ev = timeline?.[tIdx];
  const pickYear = (i: number) => { setTIdx(prev => { if (prev !== i) setShowDetail(false); return i; }); };
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [dragPos, setDragPos] = useState<number | null>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  useEffect(() => () => { dragCleanupRef.current?.(); }, []);
  const scrub = (clientX: number) => {
    const el = trackRef.current; if (!el || !timeline) return;
    const r = el.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    setDragPos(f * 100);
    pickYear(Math.round(f * (timeline.length - 1)));
  };
  const section = species.sections.find(s => s.id === chapter);
  const entries = [ ...(species.sections.length || timeline ? ["discover" as const] : []), ...(REMEMBER_ENABLED.has(species.id) ? ["remember" as const] : []) ];

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 767px)");
    const update = () => setNavigationReady(mobile.matches);
    update();
    mobile.addEventListener("change", update);
    return () => mobile.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.focus();
    return () => previous?.focus();
  }, []);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) { setRevealed(true); return; }
    // Navigation must reveal even if external media never signals readiness.
    const timer = window.setTimeout(() => setRevealed(true), mediaReady ? 1900 : 5000);
    return () => window.clearTimeout(timer);
  }, [mediaReady]);
  useEffect(() => {
    if (view !== "exhibit" && !isTimeline) headingRef.current?.focus();
  }, [view, isTimeline]);
  useEffect(() => {
    const stage = dialogRef.current;
    if (!stage) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const reset = () => {
      window.cancelAnimationFrame(frame);
      stage.style.setProperty("--encounter-shift-x", "0px");
      stage.style.setProperty("--encounter-shift-y", "0px");
    };
    const move = (event: PointerEvent) => {
      if (reduced.matches || event.pointerType !== "mouse" || view !== "exhibit") return;
      const bounds = stage.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 8;
      const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 6;
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        stage.style.setProperty("--encounter-shift-x", `${x}px`);
        stage.style.setProperty("--encounter-shift-y", `${y}px`);
      });
    };
    reset();
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerleave", reset);
    reduced.addEventListener("change", reset);
    return () => {
      reset();
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", reset);
      reduced.removeEventListener("change", reset);
    };
  }, [view]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (focused) { setFocused(false); focusRef.current?.focus(); }
        else if (view !== "exhibit") { setView("exhibit"); navRefs.current[view]?.focus(); }
        else onClose();
      }
      if (e.key === "Tab") {
        const nodes = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('a[href], button, [tabindex="0"]') ?? []).filter(el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden" && !el.closest("[inert]"));
        const first = nodes[0]; const last = nodes.at(-1);
        if (!first || !last) { e.preventDefault(); return; }
        if (e.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (document.activeElement === last || document.activeElement === dialogRef.current)) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focused, view, onClose]);
  // Tells the stylesheet when the card holds text below its lower edge (short phones).
  const measureCard = () => { const el = cardRef.current; if (el) setCardMore(el.scrollHeight - el.clientHeight - el.scrollTop > 4); };
  useEffect(() => {
    if (cardRef.current) cardRef.current.scrollTop = 0;
  }, [tIdx, view]);
  useEffect(() => {
    measureCard();
    window.addEventListener("resize", measureCard);
    return () => window.removeEventListener("resize", measureCard);
  }, [tIdx, view, showDetail, cardHidden, navigationReady]);
  const open = (next: View) => { setView(next); readingRef.current?.scrollTo({ top: 0 }); };
  const changeChapter = (id: ChapterId, focus = false) => { setChapter(id); readingRef.current?.scrollTo({ top: 0 }); if (focus) chRefs.current[id]?.focus(); };
  const back = () => { setCardHidden(false); setView("exhibit"); navRefs.current[view]?.focus(); };

  // Only the round X (or Escape at the top layer) returns to Earth; background clicks never close.
  return <section ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="encounter-title" className={`ea-encounter view-${view} ${revealed ? "is-revealed" : ""} ${navigationReady ? "is-navigation-ready" : ""} ${focused ? "is-focused" : ""} ${view !== "exhibit" && !isTimeline ? "is-reading" : ""} ${isTimeline ? "is-timeline" : ""} ${isTimeline && ev?.media.type === "Sound recording" && !focused ? "is-wide-audio" : ""}`}>
    <header className="ea-topbar ea-interface" inert={focused}>
      <div className="ea-wordmark"><span>Echo Atlas</span><span className="ea-divider" aria-hidden /><span>The Last Voices</span></div>
    </header>
    <Button ref={closeRef} variant="ghost" type="button" onClick={onClose} aria-label="Return to Earth" title="Return to Earth" className="ea-close"><X aria-hidden /></Button>

    <figure className={`ea-cinema ${mediaReady ? "is-ready" : ""}`} inert={view !== "exhibit" && !isTimeline}>
      {isTimeline && ev ? <div key={ev.year} className="ea-tl-media">
        <div className="ea-tl-stage">
          {ev.media.embed?.native ? <FittedEmbed key={ev.media.embed.src} native src={ev.media.embed.src} w={ev.media.embed.width} h={ev.media.embed.height} title={ev.media.embed.title ?? ev.media.label} />
            : ev.media.embed
            ? <FittedEmbed key={ev.media.embed.src} src={ev.media.embed.src} w={ev.media.embed.width} h={ev.media.embed.height} title={`${ev.media.label} — Cornell Lab of Ornithology | Macaulay Library`} />
                        : ev.media.record ? <article className={`ea-tl-record ${ev.media.type === "Official document" ? "is-document" : ""}`}>
              <p className="ea-tl-record-kicker">{ev.media.record.kicker}</p>
              <h3>{ev.media.record.heading}</h3>
              {ev.media.record.lines.map(l => <p key={l}>{l}</p>)}
              <a href={ev.media.record.url} target="_blank" rel="noreferrer" className="ea-original-film">Source: {ev.media.record.source} <ArrowUpRight aria-hidden /><span className="sr-only"> (opens in a new tab)</span></a>
            </article>
            : ev.media.image ? <img className={`ea-tl-photo ${ev.media.image.fit === "contain" ? "is-contain" : ""}`} src={ev.media.image.src} alt={ev.media.image.alt} width={1080} height={810} />
            : <TimelineVisual ev={ev} />}
        </div>
        {species.id === "kauai-oo" && ev.media.embed && <CornellArchiveStatus key={ev.media.url} url={ev.media.url} />}
      </div> : species.id === "lonesome-george" ? <>
      <img className="ea-player" style={{ objectFit: "contain" }} src={GEORGE_EXHIBIT_PHOTO.src} alt={GEORGE_EXHIBIT_PHOTO.alt} width={1600} height={1064} onLoad={() => setMediaReady(true)} onError={() => setMediaReady(true)} /></> : species.id === "thylacine" ? <>
      <img className="ea-player" style={{ objectFit: "contain" }} src={THYLACINE_EXHIBIT_PHOTO.src} alt={THYLACINE_EXHIBIT_PHOTO.alt} width={1280} height={890} onLoad={() => setMediaReady(true)} onError={() => setMediaReady(true)} /></> : <>
      {/* Approved photograph, not a Cornell film still. The film itself plays via
          the official Cornell embed on the 2013 Discover record. */}
      <img className="ea-player object-contain" src={species.thumbnail.src} alt={`${species.thumbnail.alt} — photograph, not a film still`} onLoad={() => setMediaReady(true)} onError={() => setMediaReady(true)} />
      <figcaption className="ea-film-link ea-interface">
        <p className="ea-evidence-label">Cornell Lab of Ornithology · Macaulay Library · ML471766</p>
        <a href={FILM_URL} target="_blank" rel="noreferrer" className="ea-original-film">View Cornell archival excerpt · ML471766 <ArrowUpRight aria-hidden /><span className="sr-only"> (opens in a new tab)</span></a>
        <p className="ea-film-note">Photograph, not a film still · Film date unknown<br />Film plays via official Cornell embed in Discover · 2013</p>
      </figcaption></>}
      {isTimeline && timeline && <div className="ea-timeline ea-interface" inert={focused}>
        <div ref={trackRef} role="slider" tabIndex={0} aria-label="Historical timeline" aria-valuemin={0} aria-valuemax={timeline.length - 1} aria-valuenow={tIdx} aria-valuetext={`${timeline[tIdx]?.year} · ${timeline[tIdx]?.title}`}
          className={`ea-tl-track ${dragging ? "is-dragging" : ""}`} style={{ "--tl-pos": `${dragPos ?? (tIdx / (timeline.length - 1)) * 100}%` } as CSSProperties}
          onPointerDown={e => {
            if (e.button !== 0) return;
            e.preventDefault(); e.currentTarget.focus();
            // Window-level listeners: robust even if pointer capture is lost (e.g. an embed loading mid-drag).
            dragCleanupRef.current?.();
            setDragging(true); scrub(e.clientX);
            const move = (ev: PointerEvent) => scrub(ev.clientX);
            const cleanup = () => {
              window.removeEventListener("pointermove", move);
              window.removeEventListener("pointerup", end);
              window.removeEventListener("pointercancel", end);
              dragCleanupRef.current = null;
            };
            const end = () => { cleanup(); setDragging(false); setDragPos(null); };
            dragCleanupRef.current = cleanup;
            window.addEventListener("pointermove", move); window.addEventListener("pointerup", end); window.addEventListener("pointercancel", end);
          }}
          onKeyDown={e => rovingKey(e, timeline.map((_, i) => String(i)), String(tIdx), id => pickYear(Number(id)))}>
          <span className="ea-tl-rail" /><span className="ea-tl-fill" />{timeline.map((t, i) => <span key={t.year} aria-hidden className={`ea-tl-dot ${i <= tIdx ? "is-past" : ""}`} style={{ left: `${(i / (timeline.length - 1)) * 100}%` }} />)}<span className="ea-tl-thumb" />
        </div>
        <ol className="ea-tl-nodes">{timeline.map((t, i) => <li key={t.year} style={{ left: `${(i / (timeline.length - 1)) * 100}%` }}><button type="button" onClick={() => pickYear(i)} aria-label={`Explore the year ${t.year}`} aria-current={i === tIdx ? "step" : undefined} tabIndex={-1} className={i === tIdx ? "is-active" : i < tIdx ? "is-past" : ""}>{t.year}</button></li>)}</ol>
        <p className="ea-tl-hint">Drag to follow the traces of its story</p>
      </div>}
    </figure>

    <nav className="ea-section-nav ea-interface" aria-label="Species sections" inert={focused}>
      {entries.map(id => <Button key={id} ref={el => { navRefs.current[id] = el; }} variant="ghost" aria-pressed={view === id} onClick={() => open(id)} onKeyDown={e => rovingKey(e, entries, id, next => { open(next); navRefs.current[next]?.focus(); })} className={`ea-section-link ${view === id ? "is-active" : ""}`}>
        {id === "discover" ? "Discover" : "Remember"}<ArrowUpRight aria-hidden />
      </Button>)}
    </nav>

    {cardHidden && (view === "exhibit" || isTimeline) && !focused && <Button variant="ghost" type="button" className="ea-card-reveal ea-interface" onClick={() => { setCardHidden(false); requestAnimationFrame(() => collapseRef.current?.focus()); }}>Show details</Button>}
    <aside ref={cardRef} onScroll={measureCard} data-more={cardMore || undefined} className={`ea-species-context ea-interface ${cardHidden ? "is-dismissed" : ""}`} aria-label="Species context" inert={cardHidden || focused || (!isTimeline && view !== "exhibit")}>
      <Button ref={collapseRef} variant="ghost" type="button" className="ea-card-collapse" aria-label="Hide details card" title="Hide details" onClick={() => { setCardHidden(true); focusRef.current?.focus(); }}><Minus aria-hidden /></Button>
      {isTimeline && ev ? <div key={ev.year} className="ea-tl-card">
        <p className="ea-location">{species.commonName}</p>
        <p className="ea-tl-year">{ev.year}</p>
        {ev.label && <p className="ea-tl-label">{ev.label}</p>}
        <h2 id="encounter-title">{ev.title}</h2>
        <p className="ea-intro">{ev.description}</p>
        <div className="ea-tl-actions">
          <a href={ev.source.url} target="_blank" rel="noreferrer">View Source {"\u2197\uFE0E"}<span className="sr-only"> (opens in a new tab)</span></a>
          {(ev.media.embed?.link ?? ev.media.image?.link) && (() => { const l = (ev.media.embed?.link ?? ev.media.image?.link)!; return <a href={l.url} target="_blank" rel="noreferrer">{l.label} {"\u2197\uFE0E"}<span className="sr-only"> (opens in a new tab)</span></a>; })()}
          <Button variant="link" aria-expanded={showDetail} onClick={() => setShowDetail(v => !v)}>{showDetail ? "Hide details" : "More details"}</Button>
        </div>
        {showDetail && <div className="ea-tl-detail">
          {ev.detail && <p className="ea-tl-note">{ev.detail}</p>}
          {(ev.media.embed?.caption ?? ev.media.image?.caption) && <p className="ea-tl-note">{ev.media.embed?.caption ?? ev.media.image?.caption}</p>}
          {ev.media.image?.credit && <p className="ea-tl-note">Photo: {ev.media.image.credit}</p>}
          <p className="ea-tl-note"><strong>{ev.media.label}</strong> · {ev.media.meta.join(" · ")}{ev.media.note ? ` · ${ev.media.note}` : ""}</p>
          {!ev.media.embed && !ev.media.image && !ev.media.record && <p className="ea-tl-note">Centre image is an illustration only; in-app display of the archive media has not been cleared.</p>}
          <a href={ev.media.url} target="_blank" rel="noreferrer" className="ea-original-film">Open original record <ArrowUpRight aria-hidden /><span className="sr-only"> (opens in a new tab)</span></a>
        </div>}
        {tIdx === timeline!.length - 1 && REMEMBER_ENABLED.has(species.id) && <Button variant="link" onClick={() => open("remember")}>Remember</Button>}
        <Button variant="link" onClick={back}>Back to exhibit</Button>
      </div> : <>
      <p className="ea-location">{species.location}</p>
      <h2 id="encounter-title">{species.commonName}</h2>
      <p className="ea-scientific"><em>{species.scientificName}</em></p>
      <p className="ea-status">{species.status}</p>
      {species.id === "kauai-oo" ? <ul className="ea-key-facts">
        <li>Endemic to <strong>Kauaʻi, Hawaiʻi</strong>.</li>
        <li>A <strong>forest bird</strong>; last habitat: dense montane ʻōhiʻa forest.</li>
        <li><strong>Historical recordings</strong> survive: film and sound.</li>
        <li>Last plausible record: a vocal response in <strong>1987</strong>.</li>
        <li>Now <strong>extinct</strong>; removed from the U.S. endangered species list in <strong>2023</strong>.</li>
      </ul> : species.id === "thylacine" ? <ul className="ea-key-facts">
        <li><strong>Carnivorous marsupial</strong> native to <strong>Tasmania</strong>.</li>
        <li>Also known as the <strong>Tasmanian tiger</strong>.</li>
        <li><strong>Historical photographs</strong> and <strong>1935 film</strong> preserve its appearance.</li>
        <li>The <strong>last known captive thylacine</strong> died in <strong>Hobart</strong> on <strong>7 September 1936</strong>.</li>
        <li>Now recognized as <strong>extinct</strong>.</li>
      </ul> : species.id === "lonesome-george" ? <ul className="ea-key-facts">
        <li>Last known pure <strong>Pinta Island</strong> giant tortoise.</li>
        <li>Rediscovered on Pinta Island in <strong>1971</strong>.</li>
        <li>Moved to <strong>Santa Cruz</strong> for conservation breeding.</li>
        <li><strong>No offspring survived</strong> despite breeding efforts.</li>
        <li>Died on <strong>24 June 2012</strong>.</li>
        <li>Endures as a <strong>symbol of conservation</strong>.</li>
      </ul> : <p className="ea-intro">{species.encounterIntro}</p>}
      <Button variant="link" onClick={() => open("credits")} className="ea-credits-link">Sources &amp; credits</Button></>}
    </aside>

    {view !== "exhibit" && !isTimeline && <div className="ea-reading-space">
      <div className="ea-reading-header">
        <h3 ref={headingRef} tabIndex={-1} className="font-display text-3xl focus:outline-none">{view === "discover" ? "Discover" : view === "remember" ? "Remember" : "Sources & credits"}</h3>
        <Button variant="ghost" onClick={back}><ArrowLeft aria-hidden />Back to exhibit</Button>
      </div>
      <div ref={readingRef} className="ea-reading-body">
        {view === "discover" && section && <>
          <div role="tablist" aria-label="Discover chapters" className="ea-chapters" onKeyDown={e => rovingKey(e, species.sections.map(s => s.id), chapter, id => changeChapter(id, true))}>
            {species.sections.map(s => <Button key={s.id} ref={el => { chRefs.current[s.id] = el; }} variant="ghost" role="tab" id={`ch-tab-${s.id}`} aria-selected={chapter === s.id} aria-controls="ch-panel" tabIndex={chapter === s.id ? 0 : -1} onClick={() => changeChapter(s.id)} className={chapter === s.id ? "is-active" : ""}>{s.title}</Button>)}
          </div>
          <article id="ch-panel" role="tabpanel" aria-labelledby={`ch-tab-${section.id}`}>
            <p className="mt-7 text-xs text-gold">Discover &amp; Learn · {species.sections.indexOf(section) + 1} of {species.sections.length}</p>
            <h4 className="mt-2 font-display text-3xl">{section.title}</h4>
            <div className="mt-5 space-y-4 text-base leading-7 text-foreground/90">{section.body.map((p, i) => <p key={i}>{p}</p>)}</div>
            <SourceList sources={section.sourceIdx.map(i => species.sources[i]).filter((s): s is SourceRef => Boolean(s))} label="Sources for this section" />
          </article>
        </>}
        {view === "remember" && <RemembranceBlock speciesId={species.id} speciesName={species.commonName} />}
        {view === "credits" && <>
          <div className="space-y-3 text-sm leading-relaxed">{species.id === "lonesome-george" ? <><p>Exhibit image: Lonesome George · Peter Wilton · 6 December 2009 · CC BY 2.0.</p><p>Discover 1877: text record of the original description, Testudo abingdonii Günther, 1877 (ITIS). Current valid name: Chelonoidis niger abingdonii.</p><p>Discover 1971: Mike Weston · 10 December 2006 · CC BY 2.0 (retrospective portrait, not the 1971 discovery).</p><p>Discover 2008: ollie harridge · 18 May 2008 · CC BY 2.0 (does not show the eggs or breeding attempt).</p><p>Discover 2012: claumoho · 23 August 2011 · CC BY 2.0 (taken while alive, not on the day of his death).</p><p>All images via Wikimedia Commons; resized for the web, not cropped.</p><SourceList sources={[{ label: "Wikimedia Commons · Lonesome George (2009)", url: GEORGE_EXHIBIT_PHOTO.url }, ...(timeline ?? []).filter(e => e.media.image).map(e => ({ label: `Wikimedia Commons · ${e.media.label}`, url: e.media.url })), { label: "CC BY 2.0 license", url: CC_BY_2 }]} label="Media sources" /><p className="ea-evidence-label">Related media</p><figure className="ea-related-film"><div className="ea-related-film-frame"><iframe src="https://www.youtube-nocookie.com/embed/c4lY3ehIVJg?rel=0" title="Solitario George — official trailer (ANIMATION 1908)" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div><figcaption><p className="ea-related-film-title">Solitario George · Animated Short</p><p className="ea-related-film-note">Artistic interpretation · Not archival footage · Official trailer, not the full film</p><a href="https://youtu.be/c4lY3ehIVJg" target="_blank" rel="noreferrer" className="ea-original-film">Watch Trailer <ArrowUpRight aria-hidden /><span className="sr-only"> (opens in a new tab)</span></a></figcaption></figure><p>Dorian Cambi · WAWA Animation Studios · 2024. Modern 3D animated short inspired by George's story.</p><SourceList sources={[{ label: "Related animated short · Galápagos Conservancy (2023)", url: "https://www.galapagos.org/newsroom/legacy-of-lonesome-george/" }]} label="Related media links" /></> : species.id === "thylacine" ? <><p>Exhibit image: {THYLACINE_EXHIBIT_PHOTO.title}.</p><p>{THYLACINE_EXHIBIT_PHOTO.credit}.</p><p>Discover 1928: Harry Burrell · G.P. Whitley Papers, Australian Museum Archives (AMS139/4/20/1) · Public domain.</p><p>Discover 1935: “Tasmanian Tiger in Colour”, NFSA Film Australia (YouTube). Original footage by David Fleay, December 1933, Beaumaris Zoo, Hobart; colourised 2021 by Samuel François-Steininger / Composite Films. This is not the separate 1935 film, which is linked externally.</p><p>Discover 1936: Ben Sheppard, 1936, Beaumaris Zoo · Tasmanian Archives NS4371-1-1063 · Public domain.</p><p>All photographs show animals in captivity, not the species in the wild.</p><SourceList sources={[{ label: "Smithsonian Institution Archives · National Zoo 1904", url: THYLACINE_EXHIBIT_PHOTO.url }, { label: "Wikimedia Commons · Hobart Zoo 1928", url: THYLACINE_PHOTO_1928.url }, ...(timeline ?? []).slice(1).flatMap(e => [e.source, { label: e.media.label, url: e.media.url }])]} label="Media sources" /></> : <><p>Atlas photograph: Kauaʻi ʻōʻō · Robert Shallenberger / USFWS · Public domain.</p><SourceList sources={[{ label: "Wikimedia Commons · Kauaioo.jpg (photograph)", url: "https://commons.wikimedia.org/wiki/File:Kauaioo.jpg" }]} label="Photograph source" /><p>Kauaʻi ʻōʻō · Film excerpt ML471766, from complete archival film ML471756.</p><p>John L. Sincock · Cornell Lab of Ornithology | Macaulay Library</p><p>Original filming date unknown. This film is not presented as synchronized footage of the 1987 vocal record.</p><p>In Discover, the 1975 photograph, 1986 song and 2013 film excerpt play through official Cornell Lab of Ornithology | Macaulay Library embed players. No Cornell media is downloaded or hosted here.</p><p>Exhibit image: the public-domain archival photograph credited above, not a frame from the Cornell film.</p><SourceList sources={[{ label: "View Cornell archival excerpt · ML471766", url: FILM_URL }, { label: "Complete Cornell archival film · ML471756", url: COMPLETE_FILM_URL }, { label: "Cornell media-use and embedding policy", url: "https://support.ebird.org/en/support/solutions/articles/48001064551-using-and-requesting-media" }]} label="Film sources" /></>}
          <p>{species.statusNote}</p><p><em>{species.scientificName}</em> {species.authority} · {species.classification.join(" · ")}</p><p>{species.classificationNote}</p><p>{species.anchor.note}</p></div>
          <SourceList sources={species.sources} label="Scientific sources" />
          {species.archive && <><ArchiveFeature archive={species.archive} /><ArchiveRecords archive={species.archive} /></>}
        </>}
      </div>
    </div>}
    {(view === "exhibit" || isTimeline) && <Button ref={focusRef} variant="ghost" aria-pressed={focused} onClick={() => setFocused(value => !value)} className="ea-focus-toggle" title={focused ? "Restore Interface" : "Focus Mode"}>
      {focused ? <Minimize aria-hidden /> : <Maximize aria-hidden />}{focused ? "Restore Interface" : "Focus Mode"}
    </Button>}
  </section>;
}
