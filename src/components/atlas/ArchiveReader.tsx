import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import { SPECIES, type Species } from "@/data/species";
import { ARCHIVE_TRACES } from "@/data/archiveTraces";

/** One page of the reader, built only from existing verified records. */
export type ReaderRecord = {
  id: string;
  commonName: string;
  scientificName: string;
  region: string;
  line: string;
  description?: string | undefined;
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

export const READER_RECORDS: ReaderRecord[] = [
  ...SPECIES.map((s): ReaderRecord => ({
    id: s.id,
    commonName: s.commonName,
    scientificName: s.scientificName,
    region: s.location,
    line: s.statusNote,
    description: s.encounterIntro,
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
  const r = READER_RECORDS[Math.min(Math.max(index, 0), total - 1)]!;
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [more, setMore] = useState(false);
  useEffect(() => setMore(false), [index]);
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

  return (
    <div className="ea-reader" role="dialog" aria-modal="true" aria-labelledby="ea-reader-title">
      <div className="ea-reader-book">
        <header className="ea-reader-top">
          <span className="ea-reader-kicker">Archive · All 15 records</span>
          <span className="ea-reader-progress" aria-live="polite">{pad(index + 1)} / {pad(total)}</span>
          <button ref={closeBtn} onClick={onClose} className="ea-reader-close" aria-label="Close archive reader"><X aria-hidden="true" /></button>
        </header>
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
            <p className="ea-reader-region">{r.region}</p>
            <h2 id="ea-reader-title" className="ea-reader-name">{r.commonName}</h2>
            <p className="ea-reader-sci">{r.scientificName}</p>
            <p className="ea-reader-line">{r.line}</p>
            {r.description && (
              <>
                <p id="ea-reader-desc" className={`ea-reader-desc${more ? "" : " is-clamped"}`}>{r.description}</p>
                <button className="ea-reader-more" aria-expanded={more} aria-controls="ea-reader-desc" onClick={() => setMore(m => !m)}>
                  {more ? "Show less" : "Read more"}
                </button>
              </>
            )}
            {r.photographSource && (
              <a className="ea-reader-link" href={r.photographSource.url} target="_blank" rel="noreferrer">
                View photograph ({r.photographSource.date}) · {r.photographSource.credit} <ExternalLink aria-hidden="true" />
              </a>
            )}
            {r.sources.length > 0 && (
              <ul className="ea-reader-sources">
                {r.sources.map((s) => (
                  <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.label}<span className="sr-only"> (opens in a new tab)</span></a></li>
                ))}
              </ul>
            )}
            {r.species && (
              <button className="ea-reader-enter" onClick={() => onEnterStory(r.species!)}>
                Enter Story <ChevronRight aria-hidden="true" />
              </button>
            )}
          </div>
        </article>
        <footer className="ea-reader-nav">
          <button onClick={() => onIndex(index - 1)} disabled={index === 0} className="ea-reader-step"><ChevronLeft aria-hidden="true" /> Previous</button>
          <button onClick={() => onIndex(index + 1)} disabled={index === total - 1} className="ea-reader-step">Next <ChevronRight aria-hidden="true" /></button>
        </footer>
      </div>
    </div>
  );
}
