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

function Flower({ bloomed }: { bloomed: boolean }) {
  return (
    <svg
      viewBox="0 0 80 120"
      className={`ea-flower-svg${bloomed ? " is-bloomed" : ""}`}
      aria-hidden
      focusable="false"
    >
      {/* stem — a gentle, slightly uneven curve */}
      <path
        d="M40 52 C41 68 38 88 40 114"
        stroke="currentColor"
        strokeWidth="1.3"
        fill="none"
        strokeLinecap="round"
        className="ea-flower-stem"
      />
      {/* two small leaves */}
      <path
        d="M40 88 C32 84 27 77 26 69 C34 72 39 79 40 88 Z"
        fill="currentColor"
        className="ea-flower-leaf"
      />
      <path
        d="M40 98 C47 95 51 89 52 82 C45 85 41 91 40 98 Z"
        fill="currentColor"
        className="ea-flower-leaf ea-flower-leaf-r"
      />
      {/* blossom: layered, tapered petals */}
      <g className="ea-flower-head">
        {/* outer petals */}
        {[0, 60, 120, 180, 240, 300].map((r, i) => (
          <g key={r} transform={`rotate(${r} 40 34)`}>
            <path
              d="M40 34 C31 27 32 11 40 4 C48 11 49 27 40 34 Z"
              fill="currentColor"
              className="ea-flower-petal ea-flower-petal-outer"
              style={{ ["--i" as string]: i }}
            />
          </g>
        ))}
        {/* inner petals, offset */}
        {[30, 90, 150, 210, 270, 330].map((r, i) => (
          <g key={r} transform={`rotate(${r} 40 34)`}>
            <path
              d="M40 34 C34.5 28 35 18 40 13 C45 18 45.5 28 40 34 Z"
              fill="currentColor"
              className="ea-flower-petal ea-flower-petal-inner"
              style={{ ["--i" as string]: i }}
            />
          </g>
        ))}
        <circle cx="40" cy="34" r="3.4" className="ea-flower-heart" fill="currentColor" />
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
    <section className="ea-remember py-2 text-center" aria-labelledby="remember-statement">
      <p
        id="remember-statement"
        className="mx-auto max-w-sm font-display text-2xl leading-snug text-foreground md:text-[26px]"
      >
        Their voices have fallen silent, but in you they echo still.
      </p>

      <div className="mt-5 flex flex-col items-center">
        <button
          type="button"
          onClick={leave}
          aria-disabled={left}
          aria-label={
            left
              ? `A flower left in remembrance of the ${speciesName}`
              : `Leave a flower in remembrance of the ${speciesName}`
          }
          className={`ea-flower${left ? " is-left" : ""}${fresh ? " is-fresh" : ""}`}
        >
          <span className="ea-flower-sway">
            <Flower bloomed={left} />
          </span>
          {fresh && (
            <span className="ea-flower-motes" aria-hidden>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <span key={i} className="ea-flower-mote" style={{ ["--i" as string]: i }} />
              ))}
            </span>
          )}
        </button>

        {left && (
          <div aria-live="polite" className={fresh ? "ea-remember-thanks-fresh" : undefined}>
            <p className="mt-4 text-sm italic text-muted-foreground">Thank you for remembering.</p>
            {/* The Living Voices section is not built yet; this CTA is visual only until then. */}
            <div className="ea-remember-cta mx-auto mt-4 max-w-md border-t border-border/60 pt-4 text-sm tracking-wide text-muted-foreground">
              <p>Remember the lost. Protect the living.</p>
              <p className="mt-2">
                <span className="text-gold">The Living Voices</span>{" "}
                <span className="ea-remember-soon">Coming Soon</span>
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
