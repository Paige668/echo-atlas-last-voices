import { useEffect, useRef } from "react";
import { ArrowLeft, Leaf } from "lucide-react";

export function LivingVoices({ onReturn }: { onReturn: () => void }) {
  const back = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    back.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onReturn(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onReturn]);
  return (
    <section role="dialog" aria-modal="true" aria-labelledby="ea-living-title" className="ea-living">
      <div className="ea-living-inner">
        <p className="ea-living-kicker">A Future Chapter · Coming Next</p>
        <Leaf className="ea-living-leaf" aria-hidden="true" />
        <h1 id="ea-living-title" className="ea-living-title">Living Voices</h1>
        <p className="ea-living-subtitle">The voices we can still protect.</p>
        <p className="ea-living-body">A future space to listen to, document, and celebrate the living natural world.</p>
        <button ref={back} onClick={onReturn} className="ea-living-return min-h-11">
          <ArrowLeft className="ea-living-return-icon" aria-hidden="true" />
          Return to The Last Voices
        </button>
      </div>
    </section>
  );
}
