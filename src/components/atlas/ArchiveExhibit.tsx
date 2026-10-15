import { ExternalLink, Lock } from "lucide-react";
import type { ArchiveExhibit as Exhibit } from "@/data/species";

export function ArchiveFeature({ archive }: { archive: Exhibit }) {
  const f = archive.featured;
  return (
    <section aria-labelledby="archive-feature" className="mt-8">
      <h4 className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Supporting archival evidence</h4>
      <figure className="mt-3 rounded-2xl border border-border bg-deep/40">
        <div className="p-3 pb-0">
          <img
            src={f.image.src}
            alt={f.image.alt}
            width={f.image.width}
            height={f.image.height}
            loading="lazy"
            className="block h-auto max-h-48 w-full rounded-md object-contain bg-secondary/30"
          />
        </div>
        <figcaption className="px-4 pb-4 pt-3">
          <p className="text-[10px] uppercase tracking-[0.28em] text-gold">{f.label}</p>
          <h3 id="archive-feature" className="mt-1.5 font-display text-xl leading-snug text-foreground">
            {f.title}
          </h3>
          <p className="mt-2 text-[13.5px] leading-relaxed text-foreground/80">{f.caption}</p>
          {f.detail && (
            <div className="mt-4">
              <img
                src={f.detail.src}
                alt={f.detail.alt}
                width={f.detail.width}
                height={f.detail.height}
                loading="lazy"
                className="block h-auto w-full rounded-md border border-border"
              />
              <p className="mt-1.5 text-xs italic text-muted-foreground">{f.detail.caption}</p>
            </div>
          )}
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[12.5px]">
            {f.facts.map((x) => (
              <div key={x.term} className="contents">
                <dt className="text-muted-foreground">{x.term}</dt>
                <dd className="text-foreground/90">{x.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-[11.5px] leading-relaxed text-muted-foreground">
            {f.credit}{" "}
            <a href={f.licenseUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-gold">
              {f.license}
            </a>
            .{" "}
            <a href={f.recordUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-gold">
              View museum record<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </figcaption>
      </figure>
    </section>
  );
}

export function ArchiveRecords({ archive }: { archive: Exhibit }) {
  return (
    <section aria-labelledby="archive-records" className="mt-8">
      <h4 id="archive-records" className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
        Archival evidence
      </h4>
      <ul className="mt-3 divide-y divide-border rounded-2xl border border-border">
        {archive.records.map((r) => {
          const pending = r.rights !== "Approved";
          return (
            <li key={r.registryId}>
              <a
                href={r.url}
                target="_blank"
                rel="noreferrer"
                className="group flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-secondary/30"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-gold/90">{r.kind}</p>
                  <p className="mt-0.5 text-sm text-foreground">{r.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{r.meta}</p>
                  <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                    {pending && <Lock className="h-3 w-3" aria-hidden />}
                    {pending
                      ? "Rights for in-app reuse pending · link to source only"
                      : "Approved · catalogue record shown above"}
                  </p>
                </div>
                <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground group-hover:text-gold" aria-hidden />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
        Recordings and film are separate events and are not played here while their rights are reviewed.
      </p>
    </section>
  );
}
