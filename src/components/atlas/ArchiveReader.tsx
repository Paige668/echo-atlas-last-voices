import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SPECIES, type Species } from "@/data/species";
import { ARCHIVE_TRACES } from "@/data/archiveTraces";

/** One page of the reader, built only from existing verified records. */
export type ReaderRecord = {
  id: string;
  commonName: string;
  scientificName: string;
  region: string;
  line: string;
  highlights: string[];
  image?: undefined | { src: string; alt: string; caption?: string; credit?: string | undefined; source?: string | undefined };
  photographSource?: { url: string; credit: string; date: string } | undefined;
  sources: { label: string; url: string }[];
  species?: Species;
};

// Credits already recorded elsewhere in the project for these exact image files
// (globe preview card, Discover timelines). Not new information.
const FEATURED_CREDIT: Record<string, { credit: string; source?: string }> = {
  "kauai-oo": { credit: "Robert Shallenberger / USFWS · Public domain" },
  thylacine: { credit: "Ben Sheppard · Tasmanian Archives NS4371-1-1063 · Public domain", source: "https://commons.wikimedia.org/wiki/File:Thylacine_at_Beaumaris_Zoo,_1936_(NS4371-1-1063).jpg" },
  "lonesome-george": { credit: "Mike Weston · 2006 · CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Lonesome_George_in_profile.png" },
};

// Summarized only from the existing species intro, habitat and status records.
const FEATURED_HIGHLIGHTS: Record<string, string[]> = {
  "kauai-oo": ["A forest bird found only on Kauaʻi, Hawaiʻi.", "Its last documented habitat was dense ʻōhiʻa forest in the Alakaʻi.", "Historical film and sound recordings preserve traces of its life."],
  thylacine: ["A carnivorous marsupial, also known as the Tasmanian tiger.", "Last known from Tasmania.", "Hobart Zoo photographs and film from 1935 preserve its appearance."],
  "lonesome-george": ["The last known pure Pinta Island giant tortoise.", "Rediscovered on Pinta in 1971; later cared for on Santa Cruz.", "Other Galápagos tortoise lineages survive, including hybrids with Pinta ancestry."],
};
const FEATURED_FACTS: Record<string, string> = {
  "kauai-oo": "Extinction delisting: 2023",
  thylacine: "Last known captive individual died: 7 September 1936",
  "lonesome-george": "Died: 24 June 2012",
};

export const READER_RECORDS: ReaderRecord[] = [
  ...SPECIES.map((s): ReaderRecord => ({
    id: s.id,
    commonName: s.commonName,
    scientificName: s.scientificName,
    region: s.location,
    line: FEATURED_FACTS[s.id] ?? s.statusNote,
    highlights: FEATURED_HIGHLIGHTS[s.id] ?? [s.habitat, s.preview.line],
    image: { src: s.thumbnail.src, alt: s.thumbnail.alt, caption: "Photograph", credit: FEATURED_CREDIT[s.id]?.credit, source: FEATURED_CREDIT[s.id]?.source },
    sources: s.sources,
    species: s,
  })),
  ...ARCHIVE_TRACES.map((t): ReaderRecord => ({
    id: t.id,
    commonName: t.commonName,
    scientificName: t.scientificName,
    region: t.region,
    line: t.line,
    highlights: [`Region: ${t.region}.`, ...(t.image ? [`${t.image.kind}: ${t.image.caption}.`] : [])],
    image: t.image && { src: t.image.src, alt: `${t.commonName}, ${t.image.kind.toLowerCase()}`, caption: `${t.image.kind} · ${t.image.caption}`, credit: t.image.credit, source: t.image.commons },
    photographSource: t.photographSource,
    sources: [],
  })),
];

export function ArchiveReader({ index, onIndex, onClose, onEnterStory }: {
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  onEnterStory: (s: Species) => void;
}) {
  const total = READER_RECORDS.length;
  const r = READER_RECORDS[Math.min(Math.max(index, 0), total - 1)];
  const closeBtn = useRef<HTMLButtonElement>(null);
  const pad = (n: number) => String(n).padStart(2, "0");

  useEffect(() => { closeBtn.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); }
      else if (e.key === "ArrowRight" && index < total - 1) onIndex(index + 1);
      else if (e.key === "ArrowLeft" && index > 0) onIndex(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, total, onIndex, onClose]);

  if (!r) return null;

  return (
    <div className="ea-reader" role="dialog" aria-modal="true" aria-labelledby="ea-reader-title">
      <div className="ea-reader-book">
        <header className="ea-reader-top">
          <span className="ea-reader-kicker">Archive · All 15 records</span>
          <span className="ea-reader-progress" aria-live="polite">{pad(index + 1)} / {pad(total)}</span>
          <Button variant="ghost" size="icon" ref={closeBtn} onClick={onClose} className="ea-reader-close" aria-label="Close archive reader"><X aria-hidden="true" /></Button>
        </header>
        <div className="ea-reader-body">
          <Button variant="ghost" size="icon" onClick={() => onIndex(index - 1)} disabled={index === 0} className="ea-reader-step ea-reader-prev" aria-label="Previous record" title="Previous record"><ChevronLeft aria-hidden="true" /></Button>
          <Button variant="ghost" size="icon" onClick={() => onIndex(index + 1)} disabled={index === total - 1} className="ea-reader-step ea-reader-next" aria-label="Next record" title="Next record"><ChevronRight aria-hidden="true" /></Button>
        <article key={r.id} className="ea-reader-page">
          <figure className="ea-reader-figure">
            {r.image ? (
              <img src={r.image.src} alt={r.image.alt} className="ea-reader-img" />
            ) : (
              <div className="ea-reader-noimg">No reusable image verified</div>
            )}
            {r.image && (r.image.caption || r.image.credit) && (
              <figcaption className="ea-reader-caption">
                {r.image.caption}{r.image.credit && <> · {r.image.credit}</>}
                {r.image.source && <> · <a href={r.image.source} target="_blank" rel="noreferrer">Source<span className="sr-only"> (opens in a new tab)</span></a></>}
              </figcaption>
            )}
          </figure>
          <div className="ea-reader-text">
            <h2 id="ea-reader-title" className="ea-reader-name">{r.commonName}</h2>
            <p className="ea-reader-sci">{r.scientificName}</p>
            <ul className="ea-reader-highlights">
              {r.highlights.map((fact) => <li key={fact}>{fact}</li>)}
            </ul>
            <p className="ea-reader-line">{r.line}</p>
            <h3 className="ea-reader-source-heading">Sources</h3>
            {r.photographSource && (
              <a className="ea-reader-link" href={r.photographSource.url} target="_blank" rel="noreferrer">
                View photograph ({r.photographSource.date}) · {r.photographSource.credit} <ExternalLink aria-hidden="true" />
              </a>
            )}
            {(r.sources.length > 0 || r.image?.source) && (
              <ul className="ea-reader-sources">
                {r.image?.source && <li><a href={r.image.source} target="_blank" rel="noreferrer">Image record<span className="sr-only"> (opens in a new tab)</span></a></li>}
                {r.sources.map((s) => (
                  <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.label}<span className="sr-only"> (opens in a new tab)</span></a></li>
                ))}
              </ul>
            )}
            {r.species && (
              <Button variant="ghost" className="ea-reader-enter" onClick={() => { if (r.species) onEnterStory(r.species); }}>
                Enter Story <ChevronRight aria-hidden="true" />
              </Button>
            )}
          </div>
        </article>
        </div>
      </div>
    </div>
  );
}
