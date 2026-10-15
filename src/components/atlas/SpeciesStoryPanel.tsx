import { useEffect, useRef } from "react";
import { X, ExternalLink } from "lucide-react";
import type { Species } from "@/data/species";

type Props = { species: Species; onClose: () => void };

export function SpeciesStoryPanel({ species, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <aside
      role="dialog"
      aria-modal="false"
      aria-labelledby="species-title"
      className="animate-fade-up fixed inset-x-0 bottom-0 z-30 max-h-[62vh] overflow-y-auto rounded-t-3xl border-t border-border bg-card/95 p-6 shadow-panel backdrop-blur-md md:inset-x-auto md:bottom-6 md:left-6 md:top-24 md:max-h-none md:w-[400px] md:rounded-3xl md:border md:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-gold">{species.location}</p>
          <h2 id="species-title" className="mt-3 font-display text-4xl leading-tight text-foreground">
            {species.commonName}
          </h2>
          <p className="mt-1 text-muted-foreground">
            <em>{species.scientificName}</em> <span className="text-sm">({species.authority})</span>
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

      <dl className="mt-6 grid gap-4 border-y border-border py-5 text-sm">
        <div>
          <dt className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Status</dt>
          <dd className="mt-1 text-foreground">
            <span className="mr-2 inline-block rounded-full border border-gold/50 px-2.5 py-0.5 text-gold">
              {species.status}
            </span>
            {species.statusNote}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Classification</dt>
          <dd className="mt-1 text-foreground">
            {species.classification.join(" · ")}
            <p className="mt-1 text-xs text-muted-foreground">{species.classificationNote}</p>
          </dd>
        </div>
      </dl>

      <p className="mt-5 leading-relaxed text-foreground/90">{species.intro}</p>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{species.anchor.note}</p>

      {/* Future story sections — placeholders only until verified content exists. */}
      <nav aria-label="Story chapters" className="mt-6 flex flex-wrap gap-2">
        {species.sections.map((s) => (
          <span
            key={s.id}
            aria-disabled="true"
            className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground"
          >
            {s.title} · coming soon
          </span>
        ))}
      </nav>

      <div className="mt-6">
        <h3 className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Sources</h3>
        <ul className="mt-2 space-y-1.5 text-sm">
          {species.sources.map((src) => (
            <li key={src.url}>
              <a
                href={src.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-foreground/85 underline decoration-border underline-offset-4 hover:text-gold"
              >
                {src.label}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
