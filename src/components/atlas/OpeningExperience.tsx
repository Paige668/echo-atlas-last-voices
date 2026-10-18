import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OPENING_REVELATION_MS, OPENING_SILENCE_MS, OPENING_JOURNEY_MS, OPENING_BIRD_MS, OPENING_BIRD_APPEAR_MS, OPENING_BIRD_FLIGHT_MS, OPENING_SLOGAN_ENTER_MS, OPENING_SLOGAN_EXIT_START_MS, OPENING_SLOGAN_FADE_MS, openingMarkerCount, onOpeningResume } from "@/lib/opening-state";
import echoAtlasLogo from "@/assets/echo-atlas-logo-light-v2.png";
import "./opening.css";

// External listening is optional; timed narrative beats never represent playback.
type Stage = "invitation" | "voice" | "silence" | "revelation" | "journey";
const ARCHIVE_URL = "https://macaulaylibrary.org/asset/228099";

export function OpeningExperience({
  onComplete,
  onFading,
  onExitToLanding,
  onMarkerReveal,
  storiesVisible = false,
}: {
  /** Completes the handoff after the final crossfade, or on skip.
   * `natural` is true only for uninterrupted journey completion — never for
   * Skip, Escape, or recovery — so only natural endings may auto-preview. */
  onComplete: (natural: boolean) => void;
  /** Fires when the overlay should start fading out. */
  onFading: () => void;
  /** "Explore without sound": leave the Opening immediately for the normal landing homepage. */
  onExitToLanding: () => void;
  onMarkerReveal?: (count: number) => void;
  storiesVisible?: boolean;
}) {
  const [stage, setStage] = useState<Stage>("invitation");
  const root = useRef<HTMLDivElement>(null);
  const completed = useRef(false);

  function finish() {
    if (completed.current) return;
    completed.current = true;
    onComplete(false);
  }

  useEffect(() => {
    const heading = root.current?.querySelector<HTMLElement>("[data-opening-focus]");
    heading?.focus({ preventScroll: true });
  }, [stage]);

  useEffect(() => {
    if (stage === "invitation" || stage === "voice" || stage === "journey") return;
    const duration = stage === "silence" ? OPENING_SILENCE_MS : OPENING_REVELATION_MS;
    const deadline = Date.now() + duration;
    let advanced = false;
    const advance = () => {
      if (advanced || completed.current || Date.now() < deadline) return;
      advanced = true;
      if (stage === "silence") {
        setStage("revelation");
      } else {
        setStage("journey");
        onFading();
      }
    };
    const timer = window.setTimeout(advance, duration);
    const removeResume = onOpeningResume(advance);
    return () => { window.clearTimeout(timer); removeResume(); };
  }, [stage, onFading]);

  useEffect(() => {
    if (stage !== "journey") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const start = Date.now();
    // The existing marker DOM gives a lightweight screen-space handoff. CSS
    // has an approximate endpoint if the globe/marker is not available yet.
    let frame = 0;
    const align = () => {
      const marker = document.querySelector<HTMLElement>('[data-opening-marker="kauai-oo"] button');
      const bounds = marker?.getBoundingClientRect();
      if (bounds && bounds.width > 0 && root.current) {
        root.current.style.setProperty("--journey-target-x", `${bounds.left + bounds.width / 2}px`);
        root.current.style.setProperty("--journey-target-y", `${bounds.top + bounds.height / 2}px`);
      }
      if (Date.now() - start < OPENING_BIRD_APPEAR_MS + OPENING_BIRD_FLIGHT_MS) frame = window.requestAnimationFrame(align);
    };
    if (!reduced) frame = window.requestAnimationFrame(align);
    let lastCount = -1;
    const reveal = () => {
      if (completed.current) return;
      const count = reduced ? 15 : openingMarkerCount(Date.now() - start, 15);
      if (count !== lastCount) { lastCount = count; onMarkerReveal?.(count); }
    };
    reveal();
    const interval = window.setInterval(reveal, 40);
    // Timer-driven completion also recovers from missing CSS animation events.
    const complete = () => {
      if (completed.current || (!reduced && Date.now() - start < OPENING_JOURNEY_MS)) return;
      reveal();
      completed.current = true;
      onComplete(true);
    };
    const timer = window.setTimeout(complete, reduced ? 0 : OPENING_JOURNEY_MS);
    const removeResume = onOpeningResume(complete);
    return () => { window.clearTimeout(timer); window.clearInterval(interval); window.cancelAnimationFrame(frame); removeResume(); };
  }, [stage, onComplete, onMarkerReveal]);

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
    const controls = Array.from(root.current?.querySelectorAll<HTMLElement>("button, a[href]") ?? []).filter(el => !el.closest("[inert], [aria-hidden='true']"));
    if (!controls.length) { event.preventDefault(); return; }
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
      style={{ "--opening-bird-duration": `${OPENING_BIRD_MS}ms`, "--opening-earth-fade-duration": `${OPENING_BIRD_MS + OPENING_BIRD_APPEAR_MS}ms`, "--opening-slogan-enter": `${OPENING_SLOGAN_ENTER_MS}ms`, "--opening-slogan-exit-start": `${OPENING_SLOGAN_EXIT_START_MS}ms`, "--opening-slogan-exit": `${OPENING_SLOGAN_FADE_MS}ms` } as CSSProperties}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ea-opening-title"
      data-journey={stage === "journey" || undefined}
      data-stories-visible={storiesVisible || undefined}
      onKeyDown={handleKeys}
    >
      {/* Living atmosphere: layered currents, echo rings, central glow. Purely
          decorative and continuous across every scene — it never resets. */}
      <div className="ea-opening-veil" aria-hidden="true"><div className="ea-opening-atmosphere">
        <div className="ea-opening-currents" />
        <div className="ea-opening-horizon" />
      </div></div>
      {stage === "journey" && <div className="ea-opening-flight" aria-hidden="true">
        <svg className="ea-opening-bird" viewBox="0 0 120 80" fill="currentColor">
          <path d="M61 43C48 28 29 14 5 10C22 23 27 39 48 47L54 51L45 62L60 57L66 54C83 49 96 34 115 8C90 17 76 30 66 42L64 39L69 35L62 35L58 38Z" />
        </svg>
        <span className="ea-opening-light-trace" />
      </div>}
      {stage === "journey" && <p className="ea-opening-slogan">Every life leaves an echo.</p>}

      <div className="ea-opening-top">
        <span className="ea-opening-brand"><img src={echoAtlasLogo} alt="Echo Atlas" width={1521} height={259} /></span>
        <Button inert={storiesVisible} aria-hidden={storiesVisible || undefined} variant="ghost" className="ea-opening-quiet" onClick={finish}>Skip Opening</Button>
      </div>
      <section key={stage === "journey" ? "revelation" : stage} className="ea-opening-content">
        <h1 id="ea-opening-title" tabIndex={-1} data-opening-focus className="ea-opening-beat">
          {stage === "invitation" && "Some voices are never heard again."}
          {stage === "voice" && "A single voice, calling into the dark."}
          {stage === "silence" && "No other bird of its kind answered."}
          {(stage === "revelation" || stage === "journey") && "This was the song of the Kauaʻi ʻōʻō, a forest bird."}
        </h1>
        {stage === "invitation" && (
          <div className="ea-opening-actions ea-opening-beat-late">
            <Button className="ea-opening-primary" onClick={() => setStage("voice")}>Begin the Story</Button>
            <Button variant="ghost" className="ea-opening-quiet" onClick={onExitToLanding}>Explore without sound</Button>
          </div>
        )}
        {stage === "voice" && (
          <div className="ea-opening-actions ea-opening-beat-late">
            <Button asChild className="ea-opening-primary">
              <a href={ARCHIVE_URL} target="_blank" rel="noopener noreferrer">
                Play the recording <ExternalLink aria-hidden="true" />
              </a>
            </Button>
            <Button variant="ghost" className="ea-opening-quiet" onClick={() => setStage("silence")}>Continue the Story</Button>
          </div>
        )}
        {(stage === "revelation" || stage === "journey") && (
          <div className="ea-opening-beat-late ea-opening-revelation">
            <p className="ea-opening-extinct">The species is now extinct.</p>
            <div className="ea-opening-context">
              <p>Kauaʻi ʻōʻō <i>(Moho braccatus)</i></p>
              <p>Historical recording: 1986 · Recordist: Jim Jacobi</p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
