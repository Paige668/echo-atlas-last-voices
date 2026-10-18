import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, ChevronLeft, ChevronRight, MapPin, X } from "lucide-react";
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
  anchor: { lat: number; lng: number };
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

// Species-level highlights for records 04–15 (sources: IUCN Red List, BirdLife International, Smithsonian, Natural History Museum London, Wikipedia species articles).
const TRACE_HIGHLIGHTS: Record<string, string[]> = {
  "chinese-paddlefish": ["Lived in the Yangtze River basin and its estuary, migrating upstream to spawn.", "A large predatory fish with a long, sword-like snout, among the largest freshwater fish in the world.", "Dams cut off its spawning routes; the IUCN declared it extinct in 2022."],
  "schomburgks-deer": ["Lived in swampy grassland plains of central Thailand's Chao Phraya valley.", "Males carried large, many-branched, basket-shaped antlers.", "Its wetlands were turned into rice fields, and the deer were hunted during floods."],
  "stellers-sea-cow": ["Grazed in shallow, kelp-rich coastal waters around the Commander Islands.", "A giant relative of dugongs and manatees, reaching around 8–9 m long and feeding on kelp.", "Described by naturalist Georg Steller in 1741; hunted to extinction within about 27 years."],
  "great-auk": ["Bred on rocky islands across the North Atlantic, from Canada to Norway.", "A flightless seabird, about 75–85 cm tall, that swam powerfully underwater to catch fish.", "The last confirmed pair was killed on the island of Eldey, off Iceland."],
  "aurochs": ["Once ranged across Europe, Asia and North Africa.", "The large wild ancestor of all domestic cattle.", "Its last herd survived in the royal Jaktorów Forest in Poland."],
  "dodo": ["Found only on the island of Mauritius in the Indian Ocean.", "A flightless bird, about 1 m tall, closely related to pigeons.", "Hunting and introduced animals wiped it out within a century of first contact."],
  "quagga": ["Grazed the plains of South Africa's Karoo and Free State.", "A plains zebra subspecies striped mainly on the front of its body, with a brown hindquarter.", "Hunted out in the wild; the last known individual died at Amsterdam's Artis Zoo."],
  "bubal-hartebeest": ["Lived across North Africa, from Morocco to Egypt.", "A grazing antelope of open grassland and semi-desert.", "Disappeared mainly through hunting."],
  "passenger-pigeon": ["Lived in the forests of eastern North America.", "Once flew in flocks of billions, feeding on acorns, beechnuts and chestnuts.", "Its last member, Martha, died at the Cincinnati Zoo."],
  "caribbean-monk-seal": ["Lived across the Caribbean Sea, Gulf of Mexico and Bahamas.", "The only seal native to the Caribbean.", "Hunted for its oil; the IUCN declared it extinct in 2008."],
  "falkland-islands-wolf": ["The only native land mammal of the Falkland Islands.", "Recorded as unusually tame, often approaching people.", "Killed by settlers protecting sheep; Charles Darwin predicted its extinction in 1834."],
  "alagoas-foliage-gleaner": ["Lived in humid Atlantic Forest in Alagoas and Pernambuco, northeastern Brazil.", "An insect-eater that searched bromeliads and dead leaves, often in mixed flocks.", "Forest clearance destroyed its habitat; BirdLife declared it extinct in 2019."],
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
    anchor: s.anchor,
    species: s,
  })),
  ...ARCHIVE_TRACES.map((t): ReaderRecord => ({
    id: t.id,
    commonName: t.commonName,
    scientificName: t.scientificName,
    region: t.region,
    line: t.line,
    highlights: TRACE_HIGHLIGHTS[t.id] ?? [`Region: ${t.region}.`],
    image: t.image && { src: t.image.src, alt: `${t.commonName}, ${t.image.kind.toLowerCase()}`, caption: `${t.image.kind} · ${t.image.caption}`, credit: t.image.credit, source: t.image.commons },
    photographSource: t.photographSource,
    sources: [],
    anchor: t.anchor,
  })),
];

export function ArchiveReader({ index, onIndex, onClose, onEnterStory, onViewOnGlobe }: {
  onViewOnGlobe?: (r: ReaderRecord) => void;
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  onEnterStory: (s: Species) => void;
}) {
  const total = READER_RECORDS.length;
  const r = READER_RECORDS[Math.min(Math.max(index, 0), total - 1)];
  const closeBtn = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const pad = (n: number) => String(n).padStart(2, "0");

  const [tocOpen, setTocOpen] = useState(false);
  const [tocAtEnd, setTocAtEnd] = useState(false);
  const tocBtn = useRef<HTMLButtonElement>(null);
  const tocList = useRef<HTMLOListElement>(null);
  const tocWrap = useRef<HTMLDivElement>(null);

  const syncTocEnd = () => {
    const el = tocList.current;
    if (!el) return;
    setTocAtEnd(el.scrollTop + el.clientHeight >= el.scrollHeight - 2);
  };

  useEffect(() => {
    const root = dialog.current;
    if (!root) return;
    closeBtn.current?.focus({ preventScroll: true });
    const onTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const controls = Array.from(root.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, [tabindex]'))
        .filter(el => el.tabIndex >= 0 && !el.matches(':disabled') && !el.closest('[inert], [hidden]') && getComputedStyle(el).display !== "none" && getComputedStyle(el).visibility !== "hidden");
      const first = controls[0];
      const last = controls.at(-1);
      if (!first || !last) { e.preventDefault(); root.focus({ preventScroll: true }); return; }
      if (!root.contains(document.activeElement) || document.activeElement === root) {
        e.preventDefault(); (e.shiftKey ? last : first).focus({ preventScroll: true });
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus({ preventScroll: true });
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus({ preventScroll: true });
      }
    };
    const containFocus = (e: FocusEvent) => {
      if (e.target instanceof Node && !root.contains(e.target)) closeBtn.current?.focus({ preventScroll: true });
    };
    document.addEventListener("keydown", onTab, true);
    document.addEventListener("focusin", containFocus);
    return () => {
      document.removeEventListener("keydown", onTab, true);
      document.removeEventListener("focusin", containFocus);
    };
  }, []);
  useEffect(() => {
    if (!tocOpen) return;
    const cur = tocList.current?.querySelector<HTMLButtonElement>('[aria-current="true"]');
    cur?.scrollIntoView?.({ block: "nearest" });
    cur?.focus({ preventScroll: true });
    syncTocEnd();
    const onDown = (e: PointerEvent) => { if (!tocWrap.current?.contains(e.target as Node)) setTocOpen(false); };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [tocOpen]);
  const pick = (i: number) => { onIndex(i); setTocOpen(false); tocBtn.current?.focus({ preventScroll: true }); };
  const onTocKey = (e: React.KeyboardEvent) => {
    const items = Array.from(tocList.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    let next = -1;
    if (e.key === "ArrowDown") next = Math.min(at + 1, items.length - 1);
    else if (e.key === "ArrowUp") next = Math.max(at - 1, 0);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    if (next >= 0) { e.preventDefault(); items[next]?.focus(); }
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (tocOpen) {
        if (e.key === "Escape") { e.preventDefault(); setTocOpen(false); tocBtn.current?.focus({ preventScroll: true }); }
        return;
      }
      if (e.key === "Escape") { e.preventDefault(); onClose(); }
      else if (e.key === "ArrowRight" && index < total - 1) onIndex(index + 1);
      else if (e.key === "ArrowLeft" && index > 0) onIndex(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, total, onIndex, onClose, tocOpen]);

  if (!r) return null;

  return (
    <div ref={dialog} tabIndex={-1} className="ea-reader" role="dialog" aria-modal="true" aria-labelledby="ea-reader-title">
      <div className="ea-reader-book">
        <header className="ea-reader-top">
          <div className="ea-reader-toc" ref={tocWrap}>
            <button type="button" ref={tocBtn} className="ea-reader-kicker ea-reader-toc-trigger" aria-expanded={tocOpen} aria-controls="ea-reader-toc-list" onClick={() => setTocOpen((o) => !o)}>
              Archive · All 15 records <ChevronDown aria-hidden="true" className="ea-reader-toc-chev" />
            </button>
            {tocOpen && (
              <div className="ea-reader-toc-panel">
                <ol id="ea-reader-toc-list" ref={tocList} className="ea-reader-toc-list" aria-label="All archive records" onKeyDown={onTocKey} onScroll={syncTocEnd}>
                  {READER_RECORDS.map((rec, i) => (
                    <li key={rec.id}>
                      <button type="button" className="ea-reader-toc-item" aria-current={i === index ? "true" : undefined} onClick={() => pick(i)}>
                        <span className="ea-reader-toc-num">{pad(i + 1)}</span>
                        <span className="ea-reader-toc-name">{rec.commonName}</span>
                        {i === index && <Check aria-hidden="true" className="ea-reader-toc-check" />}
                      </button>
                    </li>
                  ))}
                </ol>
                <p className="ea-reader-toc-more" data-at-end={tocAtEnd ? "true" : undefined} aria-hidden={tocAtEnd || undefined}>
                  <ChevronDown aria-hidden="true" className="ea-reader-toc-more-chev" />
                  Scroll for more species
                </p>
              </div>
            )}
          </div>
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
            <div className="ea-reader-actions">
            {r.species && (
              <Button variant="ghost" className="ea-reader-enter" onClick={() => { if (r.species) onEnterStory(r.species); }}>
                Enter Story <ChevronRight aria-hidden="true" />
              </Button>
            )}
            {onViewOnGlobe && (
              <Button variant="ghost" className="ea-reader-globe" onClick={() => onViewOnGlobe(r)}>
                <MapPin aria-hidden="true" /> View on Globe
              </Button>
            )}
            </div>
          </div>
        </article>
        </div>
      </div>
    </div>
  );
}
