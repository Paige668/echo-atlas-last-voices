import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { X, ExternalLink } from "lucide-react";
import type { Species, SourceRef } from "@/data/species";
import { ArchiveFeature, ArchiveRecords } from "./ArchiveExhibit";
import { RemembranceBlock } from "./RemembranceBlock";
import { CareEndingCard } from "./CareEndingCard";

/** Species that currently offer the Remember experience. */
const REMEMBER_ENABLED = new Set(["kauai-oo"]);

type Props = { species: Species; onClose: () => void };
type TabId = "explore" | "discover" | "remember-care";
type ChapterId = Species["sections"][number]["id"];
type CareSub = "remember" | "care";

/** Arrow/Home/End roving keyboard handler shared by all tablists. */
function rovingKey<T extends string>(e: ReactKeyboardEvent, ids: T[], current: T, go: (id: T) => void) {
  const i = ids.indexOf(current);
  let n = -1;
  if (e.key === "ArrowRight") n = (i + 1) % ids.length;
  else if (e.key === "ArrowLeft") n = (i - 1 + ids.length) % ids.length;
  else if (e.key === "Home") n = 0;
  else if (e.key === "End") n = ids.length - 1;
  if (n >= 0) {
    e.preventDefault();
    const next = ids[n];
    if (next !== undefined) go(next);
  }
}

/** Small secondary tablist, visually below the top-level tabs. */
function SubTabs<T extends string>({
  label, items, value, onChange, idPrefix,
}: { label: string; items: { id: T; label: string }[]; value: T; onChange: (id: T) => void; idPrefix: string }) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const go = (id: T) => {
    onChange(id);
    refs.current[id]?.focus();
  };
  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={(e) => rovingKey(e, items.map((x) => x.id), value, go)}
      className="mb-6 flex flex-wrap gap-1 rounded-full bg-muted/40 p-1"
    >
      {items.map((it) => {
        const active = it.id === value;
        return (
          <button
            key={it.id}
            ref={(el) => { refs.current[it.id] = el; }}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${it.id}`}
            aria-selected={active}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(it.id)}
            className={`min-h-9 flex-1 whitespace-nowrap rounded-full px-3 text-[13px] transition-colors ${
              active ? "bg-card text-gold" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {it.label}
          </button>
        );
      })}
    </div>
  );
}

function SourceList({ sources, label }: { sources: SourceRef[]; label: string }) {
  return (
    <div className="mt-8 border-t border-border pt-5">
      <h4 className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{label}</h4>
      <ul className="mt-3 space-y-2 text-sm">
        {sources.map((src) => (
          <li key={src.url}>
            <a
              href={src.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-start gap-1.5 text-foreground/85 underline decoration-border underline-offset-4 hover:text-gold"
            >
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

export function SpeciesStoryPanel({ species, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const bodyRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<TabId>("explore");
  const firstChapter = (species.sections[0]?.id ?? "life") as ChapterId;
  const [chapter, setChapter] = useState<ChapterId>(firstChapter);
  const [careSub, setCareSub] = useState<CareSub>("remember");
  const remembers = REMEMBER_ENABLED.has(species.id);

  const tabs: { id: TabId; label: string }[] = [
    { id: "explore", label: "Explore" },
    ...(species.sections.length ? [{ id: "discover" as TabId, label: "Discover" }] : []),
    ...(remembers ? [{ id: "remember-care" as TabId, label: "Remember & Care" }] : []),
  ];

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const toTop = () => bodyRef.current?.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });

  const select = (id: TabId, focus = false) => {
    setTab(id);
    toTop();
    if (focus) tabRefs.current[id]?.focus();
  };
  const openChapter = (id: ChapterId, focus = false) => {
    setChapter(id);
    select("discover", focus);
  };

  const onTabKey = (e: ReactKeyboardEvent) => rovingKey(e, tabs.map((t) => t.id), tab, (id) => select(id, true));

  const section = tab === "discover" ? species.sections.find((s) => s.id === chapter) : undefined;
  const chapterNo = section ? species.sections.indexOf(section) + 1 : 0;

  return (
    <aside
      role="dialog"
      aria-modal="false"
      aria-labelledby="species-title"
      className="animate-fade-up fixed inset-x-0 bottom-0 z-30 flex max-h-[78dvh] flex-col overflow-hidden rounded-t-3xl border-t border-border bg-card/95 shadow-panel backdrop-blur-md md:inset-x-auto md:bottom-6 md:left-6 md:top-24 md:max-h-none md:w-[440px] md:rounded-3xl md:border"
    >
      {/* Header */}
      <div className="flex shrink-0 items-start justify-between gap-4 px-6 pt-6 md:px-8 md:pt-8">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-[0.25em] text-gold">{species.location}</p>
          <h2 id="species-title" className="mt-2 font-display text-3xl leading-tight text-foreground md:text-4xl">
            {species.commonName}
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            <em>{species.scientificName}</em>
          </p>
        </div>
        <button
          ref={closeRef}
          onClick={onClose}
          aria-label="Close story and return to globe"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-gold hover:text-foreground"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Story sections"
        onKeyDown={onTabKey}
        className="mt-5 flex shrink-0 gap-1 overflow-x-auto overflow-y-hidden border-b border-border px-4 [scrollbar-width:none] md:px-6 [&::-webkit-scrollbar]:hidden"
      >
        {tabs.map((t) => {
          const active = t.id === tab;
          return (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[t.id] = el;
              }}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={active}
              aria-controls={`panel-${t.id}`}
              tabIndex={active ? 0 : -1}
              onClick={() => select(t.id)}
              className={`relative min-h-11 flex-1 shrink-0 whitespace-nowrap px-3 text-sm transition-colors ${
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
              <span
                aria-hidden
                className={`absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-gold transition-opacity ${
                  active ? "opacity-100" : "opacity-0"
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Body */}
      <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-6 pb-8 pt-6 md:px-8">
        {tab === "explore" ? (
          <div role="tabpanel" id="panel-explore" aria-labelledby="tab-explore" tabIndex={0}>
            <p className="max-w-prose font-display text-[19px] leading-relaxed text-foreground/95">{species.intro}</p>

            <dl className="mt-6 grid gap-5 text-sm">
              <div>
                <dt className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Status</dt>
                <dd className="mt-1.5 text-foreground">
                  <span className="mr-2 inline-block rounded-full border border-gold/50 px-2.5 py-0.5 text-gold">
                    {species.status}
                  </span>
                  <span className="text-foreground/85">{species.statusNote}</span>
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Place & habitat</dt>
                <dd className="mt-1.5 leading-relaxed text-foreground/85">{species.habitat}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">About the marker</dt>
                <dd className="mt-1.5 leading-relaxed text-foreground/85">{species.anchor.note}</dd>
              </div>
            </dl>

            <details className="mt-6 rounded-2xl border border-border px-4 py-3 text-sm">
              <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
                Scientific details
              </summary>
              <div className="mt-3 space-y-2 leading-relaxed text-foreground/85">
                <p>
                  <em>{species.scientificName}</em> {species.authority}
                </p>
                <p>{species.classification.join(" · ")}</p>
                <p className="text-xs text-muted-foreground">{species.classificationNote}</p>
              </div>
            </details>

            <p className="mt-6 text-sm text-muted-foreground">
              Continue with{" "}
              <button
                onClick={() => openChapter(firstChapter, true)}
                className="text-foreground underline decoration-gold/60 underline-offset-4 hover:text-gold"
              >
                Discover &amp; Learn: A Life
              </button>
            </p>

            {species.archive && <ArchiveFeature archive={species.archive} />}
            {species.archive && <ArchiveRecords archive={species.archive} />}
            <SourceList sources={species.sources} label="Sources" />
          </div>
        ) : tab === "remember-care" ? (
          <div role="tabpanel" id="panel-remember-care" aria-labelledby="tab-remember-care">
            <SubTabs
              label="Remember and Care"
              idPrefix="rc"
              value={careSub}
              onChange={(id) => { setCareSub(id); toTop(); }}
              items={[{ id: "remember", label: "Remember" }, { id: "care", label: "Care" }]}
            />
            <div role="tabpanel" id="rc-panel" aria-labelledby={`rc-tab-${careSub}`} tabIndex={0}>
              {careSub === "remember" ? (
                <RemembranceBlock speciesId={species.id} speciesName={species.commonName} />
              ) : (
                <CareEndingCard
                  speciesName={species.commonName}
                  onBackToStory={() => openChapter(firstChapter, true)}
                  onReturnToEarth={onClose}
                />
              )}
            </div>
          </div>
        ) : section ? (
          <div role="tabpanel" id="panel-discover" aria-labelledby="tab-discover">
          <SubTabs
            label="Discover chapters"
            idPrefix="ch"
            value={chapter}
            onChange={(id) => { setChapter(id); toTop(); }}
            items={species.sections.map((s) => ({ id: s.id as ChapterId, label: s.title }))}
          />
          <article role="tabpanel" id="ch-panel" aria-labelledby={`ch-tab-${section.id}`} tabIndex={0}>
            <p className="text-[11px] uppercase tracking-[0.25em] text-gold">
              Discover &amp; Learn · {chapterNo} of {species.sections.length}
            </p>
            <h3 className="mt-2 font-display text-3xl text-foreground">{section.title}</h3>
            <div className="mt-5 max-w-prose space-y-4 text-[16px] leading-[1.75] text-foreground/90">
              {section.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <SourceList
              sources={section.sourceIdx.map((i) => species.sources[i]).filter((x): x is SourceRef => !!x)}
              label="Sources for this section"
            />
          </article>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
