import { useEffect, useState } from "react";

type Props = { speciesId: string; speciesName: string };

const keyFor = (id: string) => `echo-atlas:remembered:${id}`;

function readStored(id: string): boolean {
  try {
    return window.localStorage.getItem(keyFor(id)) === "1";
  } catch {
    return false;
  }
}

function Flower() {
  return (
    <svg viewBox="0 0 64 96" className="h-24 w-16" aria-hidden focusable="false">
      <path d="M32 44 C32 62 31 78 32 94" stroke="currentColor" strokeWidth="1.4" fill="none" className="text-muted-foreground" />
      <path d="M32 74 C24 70 20 64 19 58 C26 60 30 66 32 74 Z" fill="currentColor" className="text-muted-foreground/60" />
      <g className="text-gold" fill="currentColor">
        {[0, 72, 144, 216, 288].map((r) => (
          <ellipse key={r} cx="32" cy="22" rx="6.5" ry="12" transform={`rotate(${r} 32 32)`} opacity="0.55" />
        ))}
        <circle cx="32" cy="32" r="4" opacity="0.95" />
      </g>
    </svg>
  );
}

export function RemembranceBlock({ speciesId, speciesName }: Props) {
  const [left, setLeft] = useState(false);
  const [fresh, setFresh] = useState(false);

  useEffect(() => {
    setLeft(readStored(speciesId));
  }, [speciesId]);

  const leave = () => {
    if (left) return;
    setLeft(true);
    setFresh(true);
    try {
      window.localStorage.setItem(keyFor(speciesId), "1");
    } catch {
      /* in-memory fallback */
    }
  };

  return (
    <section className="py-6 text-center" aria-labelledby="remember-statement">
      <p id="remember-statement" className="mx-auto max-w-sm font-display text-2xl leading-snug text-foreground md:text-[26px]">
        Their voices have fallen silent. But in you, they echo still.
      </p>

      <div className="mt-10 flex min-h-[220px] flex-col items-center">
        {left ? (
          <div className={fresh ? "animate-fade-up" : undefined}>
            <div role="img" aria-label={`A flower left in remembrance of the ${speciesName}`} className="mx-auto w-fit">
              <Flower />
            </div>
            <div aria-live="polite">
              <p className="mx-auto mt-6 max-w-xs font-display text-xl leading-snug text-foreground">
                They are gone, but their story has found a home in you.
              </p>
              <p className="mt-3 text-sm italic text-muted-foreground">Thank you for remembering.</p>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={leave}
            aria-label={`Leave a flower in remembrance of the ${speciesName}`}
            className="min-h-11 rounded-full border border-gold/60 px-6 text-sm tracking-wide text-foreground transition-colors hover:bg-gold/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            Leave a Flower
          </button>
        )}
      </div>
    </section>
  );
}
