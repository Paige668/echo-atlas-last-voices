import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Leaf } from "lucide-react";

export function ChapterSwitcher({ onLivingVoices }: { onLivingVoices: () => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const items = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); setOpen(false); root.current?.querySelector<HTMLElement>(".ea-chapter-trigger")?.focus(); }
    };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key, true);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key, true); };
  }, [open]);
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const hover = (e: React.PointerEvent, next: boolean) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(closeTimer.current);
    if (next) setOpen(true);
    else closeTimer.current = window.setTimeout(() => setOpen(false), 160);
  };
  const onMenuKey = (e: React.KeyboardEvent) => {
    const i = items.current.findIndex((b) => b === document.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = (i + (e.key === "ArrowDown" ? 1 : -1) + 2) % 2;
      items.current[n]?.focus();
    }
  };

  return (
    <div ref={root} className="ea-chapter" data-open={open || undefined} onPointerEnter={(e) => hover(e, true)} onPointerLeave={(e) => hover(e, false)}>
      <button
        type="button"
        className="ea-chapter-trigger min-h-11"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); requestAnimationFrame(() => items.current[0]?.focus()); } }}
      >
        <span>The Last Voices</span>
        <ChevronDown className="ea-chapter-chevron" aria-hidden="true" />
      </button>
      <div className="ea-chapter-menu" role="menu" aria-label="Chapters" hidden={!open ? undefined : undefined} inert={!open} onKeyDown={onMenuKey}>
        <button ref={(b) => { items.current[0] = b; }} role="menuitem" aria-current="true" className="ea-chapter-item" onClick={() => setOpen(false)}>
          <Check className="ea-chapter-icon" aria-hidden="true" />
          <span className="ea-chapter-text"><span className="ea-chapter-name">The Last Voices</span><span className="ea-chapter-sub">Current chapter</span></span>
        </button>
        <button ref={(b) => { items.current[1] = b; }} role="menuitem" className="ea-chapter-item" onClick={() => { setOpen(false); onLivingVoices(); }}>
          <Leaf className="ea-chapter-icon" aria-hidden="true" />
          <span className="ea-chapter-text"><span className="ea-chapter-name">Living Voices</span><span className="ea-chapter-sub">A future chapter</span></span>
          <span className="ea-chapter-badge">Coming Next</span>
        </button>
      </div>
    </div>
  );
}
