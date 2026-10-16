import type { TimelineEvent } from "@/data/kauaiTimeline";

// Decorative, non-playable visual states for timeline media that has not been cleared
// for in-app display. Nothing here imitates a working player or reproduces archive content.
const BARS = [18, 34, 52, 28, 66, 44, 80, 38, 58, 24, 70, 48, 30, 62, 40, 22, 54, 36, 74, 46, 26, 60, 32, 50, 20, 42, 64, 30, 16, 38];

export function TimelineVisual({ ev }: { ev: TimelineEvent }) {
  const t = ev.media.type;
  return <div className="ea-tv" aria-hidden>
    {t === "Historical film" && <div className="ea-tv-film">
      <span className="ea-tv-sprockets" />
      <div className="ea-tv-frames">{[0, 1, 2].map(i => <span key={i} className="ea-tv-frame" />)}</div>
      <span className="ea-tv-sprockets" />
    </div>}
    {t === "Sound recording" && <div className="ea-tv-wave">{BARS.map((h, i) => <span key={i} style={{ height: `${h}%` }} />)}</div>}
    {t === "Historical photograph" && <div className="ea-tv-print"><span className="ea-tv-print-img" /><span className="ea-tv-print-cap" /></div>}
    {t === "Habitat photograph" && <div className="ea-tv-habitat"><span /><span /><span /></div>}
    {(t === "Official document" || t === "Scientific record") && <div className={`ea-tv-doc ${t === "Scientific record" ? "is-field" : ""}`}>
      <span className="ea-tv-doc-head" />{Array.from({ length: 7 }, (_, i) => <span key={i} className="ea-tv-doc-line" />)}
      {t === "Official document" && <span className="ea-tv-seal" />}
    </div>}
  </div>;
}
