import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, ExternalLink, Headphones } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OPENING_REVELATION_MS, OPENING_SILENCE_MS } from "@/lib/opening-state";
import "./opening.css";

type Stage = "invitation" | "silence" | "revelation";
const ARCHIVE_URL = "https://macaulaylibrary.org/asset/228099";

export function OpeningExperience({
  onComplete,
  onFading,
}: {
  /** Fires when the final crossfade begins (globe revealed beneath). */
  onComplete: () => void;
  /** Fires when the overlay should start fading out. */
  onFading: () => void;
}) {
  const [stage, setStage] = useState<Stage>("invitation");
  const [silent, setSilent] = useState(false);
  const [fading, setFading] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heading = root.current?.querySelector<HTMLElement>("[data-opening-focus]");
    heading?.focus({ preventScroll: true });
  }, [stage]);

  useEffect(() => {
    if (stage !== "silence" && stage !== "revelation") return;
    const timer = window.setTimeout(() => {
      if (stage === "silence") {
        setStage("revelation");
      } else {
        // Final beat: fade the dark atmosphere while the Earth emerges beneath.
        setFading(true);
        onFading();
      }
    }, stage === "silence" ? OPENING_SILENCE_MS : OPENING_REVELATION_MS);
    return () => window.clearTimeout(timer);
  }, [stage, onFading]);

  useEffect(() => {
    const containFocus = (event: FocusEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        root.current?.querySelector<HTMLElement>("[data-opening-focus]")?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("focusin", containFocus);
    return () => document.removeEventListener("focusin", containFocus);
  }, []);

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onComplete();
    }
    if (event.key !== "Tab") return;
    const controls = Array.from(root.current?.querySelectorAll<HTMLElement>("button, a[href]") ?? []);
    const first = controls[0];
    const last = controls.at(-1);
    const current = document.activeElement;
    if (event.shiftKey && (current === first || !controls.includes(current as HTMLElement))) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && (current === last || !controls.includes(current as HTMLElement))) {
      event.preventDefault();
      first?.focus();
    }
  }

  return (
    <div
      ref={root}
      className="ea-opening"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ea-opening-title"
      data-fading={fading || undefined}
      onKeyDown={handleKeys}
      onTransitionEnd={(e) => {
        if (fading && e.target === root.current && e.propertyName === "opacity") onComplete();
      }}
    >
      <div className="ea-opening-top">
        <span className="ea-opening-brand">Echo Atlas</span>
        <Button variant="ghost" className="ea-opening-quiet" onClick={onComplete}>Skip Opening</Button>
      </div>
      <section key={stage} className="ea-opening-content ea-opening-beat">
        <h1 id="ea-opening-title" tabIndex={-1} data-opening-focus>
          {stage === "invitation" && "Some voices are never heard again."}
          {stage === "silence" && "No other voice answered."}
          {stage === "revelation" && (silent ? "An archival song of the Kauaʻi ʻōʻō is preserved." : "This was the song of the Kauaʻi ʻōʻō.")}
        </h1>
        {stage === "invitation" && (
          <div className="ea-opening-actions">
            <Button className="ea-opening-primary" onClick={() => setStage("silence")}><Headphones aria-hidden="true" />Listen</Button>
            <Button variant="ghost" className="ea-opening-quiet" onClick={() => { setSilent(true); setStage("silence"); }}>Explore without sound</Button>
            {/* No rights-cleared, directly controllable recording is available, so the
                Cornell archive is a small secondary link — never the main experience. */}
            <Button asChild variant="link" className="ea-opening-source">
              <a href={ARCHIVE_URL} target="_blank" rel="noopener noreferrer">
                Archival recording at Cornell Macaulay Library <ExternalLink aria-hidden="true" />
              </a>
            </Button>
          </div>
        )}
        {stage === "revelation" && (
          <>
            <p className="ea-opening-extinct">The species is now extinct.</p>
            <div className="ea-opening-context">
              <p>Kauaʻi ʻōʻō <i>(Moho braccatus)</i></p>
              <p>Historical recording: 1986 · Recordist: Jim Jacobi</p>
              <Button asChild variant="link" className="ea-opening-source">
                <a href={ARCHIVE_URL} target="_blank" rel="noopener noreferrer">
                  Cornell Macaulay Library · ML228099 <ExternalLink aria-hidden="true" />
                </a>
              </Button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
