import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, ExternalLink, Headphones } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OPENING_REVELATION_MS, OPENING_SILENCE_MS } from "@/lib/opening-state";
import "./opening.css";

type Stage = "invitation" | "listening" | "silence" | "revelation";
const ARCHIVE_URL = "https://macaulaylibrary.org/asset/228099";

export function OpeningExperience({ onComplete }: { onComplete: () => void }) {
  const [stage, setStage] = useState<Stage>("invitation");
  const [silent, setSilent] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heading = root.current?.querySelector<HTMLElement>("[data-opening-focus]");
    heading?.focus({ preventScroll: true });
  }, [stage]);

  useEffect(() => {
    if (stage !== "silence" && stage !== "revelation") return;
    const timer = window.setTimeout(() => {
      if (stage === "silence") setStage("revelation");
      else onComplete();
    }, stage === "silence" ? OPENING_SILENCE_MS : OPENING_REVELATION_MS);
    return () => window.clearTimeout(timer);
  }, [stage, onComplete]);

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
    <div ref={root} className="ea-opening" role="dialog" aria-modal="true" aria-labelledby="ea-opening-title" onKeyDown={handleKeys}>
      <div className="ea-opening-top">
        <span className="ea-opening-brand">Echo Atlas</span>
        <Button variant="ghost" className="ea-opening-quiet" onClick={onComplete}>Skip Opening</Button>
      </div>
      <section key={stage} className="ea-opening-content ea-opening-beat">
        <h1 id="ea-opening-title" tabIndex={-1} data-opening-focus>
          {stage === "invitation" && "Some voices are never heard again."}
          {stage === "listening" && "An archival voice."}
          {stage === "silence" && "No other voice answered."}
          {stage === "revelation" && (silent ? "An archival song of the Kauaʻi ʻōʻō is preserved." : "This was the song of the Kauaʻi ʻōʻō.")}
        </h1>
        {stage === "invitation" && (
          <div className="ea-opening-actions">
            <Button className="ea-opening-primary" onClick={() => setStage("listening")}><Headphones aria-hidden="true" />Listen</Button>
            <Button variant="ghost" className="ea-opening-quiet" onClick={() => { setSilent(true); setStage("silence"); }}>Explore without sound</Button>
          </div>
        )}
        {stage === "listening" && (
          <>
            {/* Opening-context embedding eligibility is not confirmed. No iframe or copied audio. */}
            <div className="ea-opening-listening">
              <p className="ea-opening-description">A historical bird song preserved in a field recording. No translation of its calls is implied.</p>
              <Button asChild variant="link" className="ea-opening-source"><a href={ARCHIVE_URL} target="_blank" rel="noopener noreferrer">Listen at Cornell Macaulay Library <ExternalLink aria-hidden="true" /></a></Button>
              <p className="ea-opening-description">Press play on the original archive page. Return here when you are ready, or continue without audio.</p>
            </div>
            <Button className="ea-opening-primary" onClick={() => setStage("silence")}>Continue <ArrowRight aria-hidden="true" /></Button>
          </>
        )}
        {stage === "silence" && <p className="ea-opening-description">A poetic reflection on loss.</p>}
        {stage === "revelation" && (
          <>
            <p className="ea-opening-extinct">The species is now extinct.</p>
            <div className="ea-opening-context">
              <p>Kauaʻi ʻōʻō <i>(Moho braccatus)</i></p>
              <p>Historical recording: 1986 · Recordist: Jim Jacobi</p>
              <Button asChild variant="link" className="ea-opening-source"><a href={ARCHIVE_URL} target="_blank" rel="noopener noreferrer">Cornell Macaulay Library · ML228099 <ExternalLink aria-hidden="true" /></a></Button>
            </div>
            <Button variant="ghost" className="ea-opening-quiet" onClick={onComplete}>Continue to Earth <ArrowRight aria-hidden="true" /></Button>
          </>
        )}
      </section>
    </div>
  );
}