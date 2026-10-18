import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";

/** Cross-origin load events cannot distinguish verification from media readiness. */
export function CornellArchiveStatus({ url }: { url: string }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), 8000);
    return () => window.clearTimeout(timer);
  }, []);
  return <div className="ea-cornell-status">
    <p role="status"><span className="ea-cornell-indicator" data-waiting={!slow || undefined} aria-hidden />
      {slow ? "The archive may take a moment to load." : "Connecting to Cornell archival player…"}
    </p>
    <a href={url} target="_blank" rel="noopener noreferrer">Open at Cornell <ArrowUpRight aria-hidden /><span className="sr-only"> (opens in a new tab)</span></a>
  </div>;
}