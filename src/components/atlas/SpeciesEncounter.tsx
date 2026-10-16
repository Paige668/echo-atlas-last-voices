import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { ArrowLeft, ArrowUpRight, ExternalLink, Maximize, Minimize, X } from "lucide-react";
import type { Species, SourceRef } from "@/data/species";
import { Button } from "@/components/ui/button";
import { ArchiveFeature, ArchiveRecords } from "./ArchiveExhibit";
import { RemembranceBlock } from "./RemembranceBlock";
import { CareEndingCard } from "./CareEndingCard";

const REMEMBER_ENABLED = new Set(["kauai-oo"]);
const FILM_URL = "https://macaulaylibrary.org/asset/471766";
// Third-party YouTube candidate: uploader chain, authenticity and reuse rights are unverified.
const YT_ID = "x2KH5AoyeBc";
const YT_URL = `https://www.youtube.com/watch?v=${YT_ID}`;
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
  const [mediaReady, setMediaReady] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const firstChapter = species.sections[0]?.id ?? "life";
  const [chapter, setChapter] = useState<ChapterId>(firstChapter);
  const section = species.sections.find(s => s.id === chapter);
  const entries = [ ...(species.sections.length ? ["discover" as const] : []), ...(REMEMBER_ENABLED.has(species.id) ? ["remember" as const] : []) ];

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
    if (view !== "exhibit") headingRef.current?.focus();
  }, [view]);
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
  const open = (next: View) => { setView(next); readingRef.current?.scrollTo({ top: 0 }); };
  const changeChapter = (id: ChapterId, focus = false) => { setChapter(id); readingRef.current?.scrollTo({ top: 0 }); if (focus) chRefs.current[id]?.focus(); };
  const back = () => { setView("exhibit"); navRefs.current[view]?.focus(); };

  return <section ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="encounter-title" onClick={event => {
    const target = event.target;
    // Leave navigation, reading, external links and the actual player untouched.
    if (!(target instanceof Element) || target.closest('button, a, iframe, input, select, textarea, [role="button"], .ea-reading-space')) return;
    onClose();
  }} className={`ea-encounter ${revealed ? "is-revealed" : ""} ${focused ? "is-focused" : ""} ${view !== "exhibit" ? "is-reading" : ""}`}>
    <header className="ea-topbar ea-interface" inert={focused}>
      <div className="ea-wordmark"><span>Echo Atlas</span><span className="ea-divider" aria-hidden /><span>The Last Voices</span></div>
    </header>
    <Button ref={closeRef} variant="ghost" type="button" onClick={onClose} aria-label="Return to Earth" title="Return to Earth" className="ea-close"><X aria-hidden /></Button>

    <figure className={`ea-cinema ${mediaReady ? "is-ready" : ""}`} inert={view !== "exhibit"}>
      <iframe className="ea-player" src={`https://www.youtube-nocookie.com/embed/${YT_ID}?rel=0`} title="Kauaʻi ʻōʻō — third-party YouTube video (source unverified)" allow="encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen onLoad={() => setMediaReady(true)} />
      <figcaption className="ea-film-link ea-interface">
        <p className="ea-evidence-label">Third-party YouTube video · Rights not verified</p>
        <a href={FILM_URL} target="_blank" rel="noreferrer" className="ea-original-film">View Original Archival Film · ML471766 <ArrowUpRight aria-hidden /><span className="sr-only"> (opens in a new tab)</span></a>
      </figcaption>
    </figure>

    <nav className="ea-section-nav ea-interface" aria-label="Species sections" inert={focused}>
      {entries.map(id => <Button key={id} ref={el => { navRefs.current[id] = el; }} variant="ghost" aria-pressed={view === id} onClick={() => open(id)} onKeyDown={e => rovingKey(e, entries, id, next => { open(next); navRefs.current[next]?.focus(); })} className={`ea-section-link ${view === id ? "is-active" : ""}`}>
        {id === "discover" ? "Discover" : "Remember"}<ArrowUpRight aria-hidden />
      </Button>)}
    </nav>

    <aside className={`ea-species-context ea-interface ${cardHidden ? "is-dismissed" : ""}`} aria-label="Species context" tabIndex={cardHidden ? -1 : 0} inert={cardHidden || focused || view !== "exhibit"} onClick={event => {
      event.stopPropagation();
      if (event.target instanceof Element && event.target.closest('button, a')) return;
      setCardHidden(true);
      focusRef.current?.focus();
    }} onKeyDown={event => {
      if (event.target !== event.currentTarget || !["Enter", " "].includes(event.key)) return;
      event.preventDefault();
      setCardHidden(true);
      focusRef.current?.focus();
    }}>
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
      </ul> : <p className="ea-intro">{species.encounterIntro}</p>}
      <Button variant="link" onClick={() => open("credits")} className="ea-credits-link">Sources &amp; credits</Button>
    </aside>

    {view !== "exhibit" && <div className="ea-reading-space">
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
        {view === "remember" && <><RemembranceBlock speciesId={species.id} speciesName={species.commonName} /><CareEndingCard speciesName={species.commonName} onBackToStory={() => { setChapter(firstChapter); open("discover"); }} onReturnToEarth={onClose} /></>}
        {view === "credits" && <>
          <div className="space-y-3 text-sm leading-relaxed"><p>Kauaʻi ʻōʻō · ML471766</p><p>John L. Sincock · Cornell Lab of Ornithology | Macaulay Library</p><p>Filming date unknown.</p><p>Official film link only. In-app embedding has not been cleared for this use.</p><p>Exhibit player: a third-party YouTube video candidate uploaded by “LeSNE”. Its original source, authenticity and reuse permission are unverified; it is not the Cornell archive above, and embeddability does not imply reuse permission.</p><SourceList sources={[{ label: "Third-party YouTube candidate · source and rights unverified", url: YT_URL }, { label: "Original archival film · ML471766", url: FILM_URL }, { label: "Cornell media-use and embedding policy", url: "https://support.ebird.org/en/support/solutions/articles/48001064551-using-and-requesting-media" }]} label="Film sources" />
          <p>{species.statusNote}</p><p><em>{species.scientificName}</em> {species.authority} · {species.classification.join(" · ")}</p><p>{species.classificationNote}</p><p>{species.anchor.note}</p></div>
          <SourceList sources={species.sources} label="Scientific sources" />
          {species.archive && <><ArchiveFeature archive={species.archive} /><ArchiveRecords archive={species.archive} /></>}
        </>}
      </div>
    </div>}
    {view === "exhibit" && <Button ref={focusRef} variant="ghost" aria-pressed={focused} onClick={() => setFocused(value => !value)} className="ea-focus-toggle" title={focused ? "Restore Interface" : "Focus Mode"}>
      {focused ? <Minimize aria-hidden /> : <Maximize aria-hidden />}{focused ? "Restore Interface" : "Focus Mode"}
    </Button>}
  </section>;
}
