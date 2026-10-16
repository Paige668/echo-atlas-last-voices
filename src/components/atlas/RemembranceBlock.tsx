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

const BLOOM_MS = 3800;

export function RemembranceBlock({ speciesId, speciesName }: Props) {
  // invite: bud closed · blooming: first-time animation · done: stable memorial
  const [phase, setPhase] = useState<"invite" | "blooming" | "done">("invite");
  const left = phase !== "invite";
  const fresh = phase === "blooming";

  useEffect(() => {
    setPhase(readStored(speciesId) ? "done" : "invite");
  }, [speciesId]);

  useEffect(() => {
    if (phase !== "blooming") return;
    const t = window.setTimeout(() => setPhase("done"), BLOOM_MS);
    return () => window.clearTimeout(t);
  }, [phase]);

  const leave = () => {
    if (phase !== "invite") return;
    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase(reduce ? "done" : "blooming");
    try {
      window.localStorage.setItem(keyFor(speciesId), "1");
    } catch {
      /* in-memory fallback */
    }
  };

  return (
    <section
      className={`ea-remember ea-remember--${phase} py-2 text-center`}
      aria-label={`Remember the ${speciesName}`}
    >
      <div className="ea-remember-lead mx-auto max-w-sm font-display text-2xl leading-snug text-foreground md:text-[26px]">
        <p className="ea-remember-invite" aria-hidden={left}>
          Would you leave a flower in their memory?
        </p>
        <p className="ea-remember-poem" aria-hidden={!left}>
          Their voices have fallen silent,
          <br />
          but in you they echo still.
        </p>
      </div>

      <div className="mt-5 flex flex-col items-center">
        <button
          type="button"
          onClick={leave}
          disabled={left}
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

        <div className="ea-remember-foot mt-4 text-sm">
          <p className="ea-remember-hint text-muted-foreground" aria-hidden={left}>
            Tap the flower to leave it.
          </p>
          <p className="ea-remember-thanks italic text-muted-foreground" aria-hidden={!left}>
            Thank you for remembering.
          </p>
        </div>
        <p className="sr-only" aria-live="polite">
          {phase === "done" ? "Flower left. Thank you for remembering." : ""}
        </p>
      </div>
    </section>
  );
}
