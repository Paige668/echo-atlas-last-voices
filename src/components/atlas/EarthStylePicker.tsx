import { useState } from "react";
import { EARTH_STYLES, getEarthStyle, setEarthStyle, type EarthStyleId } from "@/lib/earth-treatment";

/** Temporary comparison control; remove once a look is chosen. */
export function EarthStylePicker() {
  const [active, setActive] = useState<EarthStyleId>(getEarthStyle().id);
  return (
    <div role="radiogroup" aria-label="Earth style preview" className="ea-earth-style-picker">
      {EARTH_STYLES.map((s, i) => (
        <button key={s.id} role="radio" aria-checked={active === s.id} data-active={active === s.id || undefined}
          onClick={() => { setEarthStyle(s.id); setActive(s.id); }}>
          <span>{i + 1}</span>{s.label}
        </button>
      ))}
    </div>
  );
}
