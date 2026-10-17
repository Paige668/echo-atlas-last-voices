import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ExternalLink, Headphones } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OPENING_REVELATION_MS, OPENING_SILENCE_MS } from "@/lib/opening-state";
import "./opening.css";

// Voice playback is gated: no directly playable, rights-cleared asset exists.
// The Voice scene is a visual interlude only — it never simulates playback,
// never synthesizes sound, and never auto-advances on an estimated duration.
type Stage = "invitation" | "voice" | "silence" | "revelation";
const ARCHIVE_URL = "https://macaulaylibrary.org/asset/228099";

export function OpeningExperience({
  onComplete,
  onFading,
}: {
  /** Completes the handoff after the final crossfade, or on skip. */
  onComplete: () => void;
  /** Fires when the overlay should start fading out. */
  onFading: () => void;
}) {
  const [stage, setStage] = useState<Stage>("invitation");
  const [silent, setSilent] = useState(false);
  const [fading, setFading] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const completed = useRef(false);

  function finish() {
    if (completed.current) return;
    completed.current = true;
    onComplete();
  }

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
    if (!fading) return;
    // No transition event is emitted when reduced motion removes the fade.
    // A fallback also keeps exploration reachable if a browser drops the event.
    const delay = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 0 : 1600;
    const timer = window.setTimeout(() => {
      if (completed.current) return;
      completed.current = true;
      onComplete();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [fading, onComplete]);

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
      finish();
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
        if (fading && e.target === root.current) finish();
      }}
    >
      {/* Living atmosphere: layered currents, echo rings, central glow. Purely
          decorative and continuous across every scene — it never resets. */}
      <div className="ea-opening-atmosphere" aria-hidden="true">
        <div className="ea-opening-currents" />
        <div className="ea-opening-horizon" />
      </div>

      <div className="ea-opening-top">
        <span className="ea-opening-brand">Echo Atlas</span>
        <Button variant="ghost" className="ea-opening-quiet" onClick={finish}>Skip Opening</Button>
      </div>
      <section key={stage} className="ea-opening-content">
        <h1 id="ea-opening-title" tabIndex={-1} data-opening-focus className="ea-opening-beat">
          {stage === "invitation" && "Some voices are never heard again."}
          {stage === "voice" && "A single voice, calling into the dark."}
          {stage === "silence" && "No other voice answered."}
          {stage === "revelation" && (silent ? "An archival song of the Kauaʻi ʻōʻō is preserved." : "This was the song of the Kauaʻi ʻōʻō.")}
        </h1>
        {stage === "invitation" && (
          <div className="ea-opening-actions ea-opening-beat-late">
            <Button className="ea-opening-primary" onClick={() => setStage("voice")}><Headphones aria-hidden="true" />Listen</Button>
            <Button variant="ghost" className="ea-opening-quiet" onClick={() => { setSilent(true); setStage("silence"); }}>Explore without sound</Button>
          </div>
        )}
        {stage === "voice" && (
          <div className="ea-opening-voice ea-opening-beat-late">
            <div className="ea-opening-soundscape" aria-hidden="true">
              <span className="ea-opening-ring" />
              <span className="ea-opening-ring" />
              <span className="ea-opening-ring" />
              <span className="ea-opening-wave" />
            </div>
            <p className="ea-opening-description">
              No authorized recording can play within this page yet — the song rests in the archive.
            </p>
            <Button className="ea-opening-primary" onClick={() => setStage("silence")}>Continue</Button>
          </div>
        )}
        {stage === "revelation" && (
          <div className="ea-opening-beat-late ea-opening-revelation">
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
          </div>
        )}
      </section>
    </div>
  );
}
