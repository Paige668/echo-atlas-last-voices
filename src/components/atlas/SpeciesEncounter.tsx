import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { X, ExternalLink, ImageOff } from "lucide-react";
import type { Species, SourceRef } from "@/data/species";
import { ArchiveFeature, ArchiveRecords } from "./ArchiveExhibit";
import { RemembranceBlock } from "./RemembranceBlock";
import { CareEndingCard } from "./CareEndingCard";

/** Species that currently offer the Remember experience. */
const REMEMBER_ENABLED = new Set(["kauai-oo"]);

type Props = { species: Species; onClose: () => void };
/** "exhibit" is the initial encounter view; Discover/Remember are the two primary entries. */
type View = "exhibit" | "discover" | "remember";
type ChapterId = Species["sections"][number]["id"];

function rovingKey<T extends string>(e: ReactKeyboardEvent, ids: T[], current: T, go: (id: T) => void, vertical = false) {
  const i = Math.max(0, ids.indexOf(current));
  const nextKey = vertical ? "ArrowDown" : "ArrowRight";
  const prevKey = vertical ? "ArrowUp" : "ArrowLeft";
  let n = -1;
  if (e.key === nextKey) n = (i + 1) % ids.length;
  else if (e.key === prevKey) n = (i - 1 + ids.length) % ids.length;
  else if (e.key === "Home") n = 0;
  else if (e.key === "End") n = ids.length - 1;
  if (n >= 0) {
    e.preventDefault();
    const id = ids[n];
    if (id !== undefined) go(id);
  }
}

function SourceList({ sources, label }: { sources: SourceRef[]; label: string }) {
  return (
    <div className="mt-8 border-t border-border pt-5">
      <h4 className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{label}</h4>
      <ul className="mt-3 space-y-2 text-sm">
        {sources.map((src) => (
          <li key={src.url}>
            <a href={src.url} target="_blank" rel="noreferrer" className="inline-flex items-start gap-1.5 text-foreground/85 underline decoration-border underline-offset-4 hover:text-gold">
              {src.label}
              <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SpeciesEncounter({ species, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const navRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const chRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const centerRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>("exhibit");
  const firstChapter = (species.sections[0]?.id ?? "life") as ChapterId;
  const [chapter, setChapter] = useState<ChapterId>(firstChapter);
  const remembers = REMEMBER_ENABLED.has(species.id);

  const entries: { id: Exclude<View, "exhibit">; label: string }[] = [
    ...(species.sections.length ? [{ id: "discover" as const, label: "Discover" }] : []),
    ...(remembers ? [{ id: "remember" as const, label: "Remember" }] : []),
  ];

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const toTop = () => centerRef.current?.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  const open = (v: View, focus = false) => {
    setView(v);
    toTop();
    if (focus) navRefs.current[v]?.focus();
  };
  const openChapter = (id: ChapterId, focus = false) => {
    setChapter(id);
    open("discover", focus);
  };

  const section = species.sections.find((s) => s.id === chapter);
  const chapterNo = section ? species.sections.indexOf(section) + 1 : 0;

  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="encounter-title"
      className="animate-fade-up fixed inset-0 z-30 overflow-y-auto bg-background/95 backdrop-blur-md md:overflow-hidden"
    >
      <div className="mx-auto flex min-h-full max-w-[1400px] flex-col px-5 py-5 md:h-full md:px-10 md:py-8">
        {/* Top bar */}
        <div className="flex shrink-0 items-center justify-between gap-4">
          <p className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground">Species Encounter</p>
          <button
            ref={closeRef}
            onClick={onClose}
            aria-label="Close and return to Earth"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm text-muted-foreground transition-colors hover:border-gold hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden /> Return to Earth
          </button>
        </div>

        <div className="mt-5 grid min-h-0 flex-1 gap-6 md:mt-8 md:grid-cols-[160px_minmax(0,1fr)_260px] md:gap-10">
          {/* Left: primary navigation */}
          <nav aria-label="Species sections" className="md:pt-2">
            <div
              role="tablist"
              aria-orientation="vertical"
              aria-label="Species sections"
              onKeyDown={(e) => rovingKey(e, entries.map((x) => x.id), view === "exhibit" ? entries[0]!.id : view, (id) => open(id, true), true)}
              className="flex gap-1 md:flex-col"
            >
              {entries.map((it, idx) => {
                const active = view === it.id;
                return (
                  <button
                    key={it.id}
                    ref={(el) => { navRefs.current[it.id] = el; }}
                    role="tab"
                    id={`enc-tab-${it.id}`}
                    aria-selected={active}
                    aria-controls="enc-center"
                    tabIndex={active || (view === "exhibit" && idx === 0) ? 0 : -1}
                    onClick={() => open(it.id)}
                    className={`min-h-11 rounded-lg px-4 text-left font-display text-xl tracking-wide transition-colors duration-300 hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background focus-visible:outline-none ${
                      active ? "text-gold" : "text-muted-foreground"
                    }`}
                  >
                    {it.label}
                  </button>
                );
              })}
            </div>
            {view !== "exhibit" && (
              <button onClick={() => open("exhibit")} className="mt-3 hidden px-4 text-xs text-muted-foreground underline underline-offset-4 hover:text-gold md:block">
                ← Back to exhibit
              </button>
            )}
          </nav>

          {/* Center: main archive exhibit or selected section */}
          <div
            ref={centerRef}
            id="enc-center"
            role={view === "exhibit" ? "region" : "tabpanel"}
            aria-label={view === "exhibit" ? "Main archive exhibit" : undefined}
            aria-labelledby={view === "exhibit" ? undefined : `enc-tab-${view}`}
            tabIndex={0}
            className="min-h-0 overscroll-contain md:order-none md:overflow-y-auto md:pr-2"
          >
            {view === "exhibit" ? (
              <div key="exhibit" className="animate-fade-up">
                {/* Placeholder for future authorised media — clearly labelled, never a fake photo */}
                <figure className="grid aspect-[4/3] w-full place-items-center rounded-3xl border border-dashed border-border bg-secondary/20 md:aspect-[16/10]">
                  <div className="max-w-sm px-6 text-center text-muted-foreground">
                    <ImageOff className="mx-auto h-8 w-8 text-gold/70" aria-hidden />
                    <p className="mt-4 text-[11px] uppercase tracking-[0.28em] text-gold">Exhibit media pending</p>
                    <p className="mt-2 text-sm leading-relaxed">
                      A photograph or film of the living bird will appear here once its rights are confirmed.
                    </p>
                  </div>
                </figure>
                {species.archive && <ArchiveFeature archive={species.archive} />}
                {species.archive && <ArchiveRecords archive={species.archive} />}
              </div>
            ) : view === "discover" && section ? (
              <div key="discover" className="animate-fade-up">
                <div
                  role="tablist"
                  aria-label="Discover chapters"
                  onKeyDown={(e) => rovingKey(e, species.sections.map((s) => s.id as ChapterId), chapter, (id) => { setChapter(id); toTop(); chRefs.current[id]?.focus(); })}
                  className="mb-6 flex flex-wrap gap-1 rounded-full bg-muted/40 p-1"
                >
                  {species.sections.map((s) => {
                    const active = s.id === chapter;
                    return (
                      <button
                        key={s.id}
                        ref={(el) => { chRefs.current[s.id] = el; }}
                        role="tab"
                        id={`ch-tab-${s.id}`}
                        aria-selected={active}
                        aria-controls="ch-panel"
                        tabIndex={active ? 0 : -1}
                        onClick={() => { setChapter(s.id as ChapterId); toTop(); }}
                        className={`min-h-9 flex-1 whitespace-nowrap rounded-full px-3 text-[13px] transition-colors ${active ? "bg-card text-gold" : "text-muted-foreground hover:text-foreground"}`}
                      >
                        {s.title}
                      </button>
                    );
                  })}
                </div>
                <article role="tabpanel" id="ch-panel" aria-labelledby={`ch-tab-${section.id}`} className="max-w-prose">
                  <p className="text-[11px] uppercase tracking-[0.25em] text-gold">
                    Discover &amp; Learn · {chapterNo} of {species.sections.length}
                  </p>
                  <h3 className="mt-2 font-display text-3xl text-foreground">{section.title}</h3>
                  <div className="mt-5 space-y-4 text-[16px] leading-[1.75] text-foreground/90">
                    {section.body.map((p, i) => <p key={i}>{p}</p>)}
                  </div>
                  <SourceList
                    sources={section.sourceIdx.map((i) => species.sources[i]).filter((x): x is SourceRef => !!x)}
                    label="Sources for this section"
                  />
                </article>
              </div>
            ) : view === "remember" ? (
              <div key="remember" className="animate-fade-up max-w-prose">
                <RemembranceBlock speciesId={species.id} speciesName={species.commonName} />
                <div className="mt-10">
                  <CareEndingCard
                    speciesName={species.commonName}
                    onBackToStory={() => openChapter(firstChapter, true)}
                    onReturnToEarth={onClose}
                  />
                </div>
              </div>
            ) : null}
          </div>

          {/* Right: species context */}
          <aside aria-label="Species context" className="order-first md:order-none md:overflow-y-auto">
            <p className="text-[11px] uppercase tracking-[0.25em] text-gold">{species.location}</p>
            <h2 id="encounter-title" className="mt-2 font-display text-3xl leading-tight text-foreground md:text-4xl">
              {species.commonName}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground"><em>{species.scientificName}</em></p>
            <span className="mt-4 inline-block rounded-full border border-gold/50 px-2.5 py-0.5 text-sm text-gold">
              {species.status}
            </span>
            <p className="mt-4 text-sm leading-relaxed text-foreground/85">{species.habitat}</p>

            <details className="mt-6 rounded-2xl border border-border px-4 py-3 text-sm">
              <summary className="cursor-pointer text-muted-foreground hover:text-foreground">Sources &amp; credits</summary>
              <div className="mt-3 space-y-3 leading-relaxed text-foreground/85">
                <p className="text-xs">{species.statusNote}</p>
                <p className="text-xs"><em>{species.scientificName}</em> {species.authority} · {species.classification.join(" · ")}</p>
                <p className="text-xs text-muted-foreground">{species.classificationNote}</p>
                <p className="text-xs text-muted-foreground">{species.anchor.note}</p>
                <SourceList sources={species.sources} label="Sources" />
              </div>
            </details>
          </aside>
        </div>
      </div>
    </section>
  );
}
