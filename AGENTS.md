<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Isolate Encounter tokens/fonts from Earth; load reading views on demand.
- Homepage/Opening share the approved logo with scoped sizes; its bird is the favicon; chapter branding stays isolated.
- Keep reading-view return controls unobstructed; Back to exhibit restores species context; Encounter and selected species stay mounted.
- Encounter closes only via round X or top-layer Escape; timeline drags use window-level pointer listeners; parallax uses local translations with reduced-motion opt-out.
- Archival player integration needs official embed HTML plus reuse eligibility; otherwise show the original source link with approved evidence, never a guessed iframe URL.
- Refine Earth material in place with map-gated neutral ocean luminance and two disposable, non-pickable additive atmosphere shells; keep renderer, lights, textures and camera — static shaders preserve interactions without an extra loop or WebGL rebuild.
- Scope homepage atmosphere experiments to the homepage gradient and direct chrome selectors; the accepted dark gradient is named for reversal; shared card/encounter tokens must not inherit experimental text colors.
- Calibrate Earth textures offline with a geographic land guard and deterministic pixel math; serve a separately named CDN asset and keep an explicit original-texture switch; no runtime effects or generated geography.
- Keep external photo fallback metadata on archive records; render source links without fetching media; scope link focus/edge guards to those records only.
- Keep first-visit Opening in an isolated overlay with safe storage helpers and one completion handoff to exploring mode; globe stays mounted and inert beneath it (no WebGL rebuild or navigation change).
- Opening's external recording choice is user-controlled; later scenes are timer-driven with no in-page player (avoids unverified media rights).
- During Opening's journey, show only the museum underlay and globe beneath its fading veil; homepage chrome stays inert and hidden until completion (no Stage 6 styling change).
- Decorate globe markers via an optional Opening reveal count with inert/visibility gating; the globe keeps hemisphere visibility and marker handlers; no extra objects or WebGL rebuilds.
- Coordinate the Opening overlay with existing explicit camera focus and marker DOM bounds; approximate CSS endpoint plus timer-based completion keeps the bird handoff recoverable.
- Derive Opening bird/marker/completion timing from phase constants; pass total animation durations to scoped CSS variables to keep CSS and timers in sync.
- Resolve first-visit storage before paint on the client-only homepage; only automatic Opening stages have resume/deadline recovery — visitor choices never time out.
- Preserve the globe's last positive container size and keep the one context-restore request on the existing Three renderer; navigation stays available without remount/retry loops.
- Fit the globe camera to measured canvas and perspective FOV; Exploring requests restore scale; resize preserves orientation and zoom without remounting or replaying Opening focus.
- Featured hover uses the same sequenced focus request and pointOfView effect as Opening; snapshot-cancel only hover flights for retarget/manual input, preserve live zoom, and decorate existing marker DOM without rebuilding it.
- Reserve measured homepage chrome space outside the globe canvas; mobile Encounter navigation reveals independently of media readiness so slow embeds can't block exit.
- Tablet Landing only: measure disjoint regions (data-tablet-stack in portrait, --globe-left from the landscape message column); no fixed offsets, no shared-layout changes.
- Opening completion carries a natural flag: only uninterrupted journey completion requests the one-shot Kauaʻi auto-preview (autoPreviewNonce); Skip/Escape/Explore-without-sound/B01 recovery pass false; the globe reuses its preview registry and dismisses on Escape, outside pointer down, or Encounter entry.
- Floating preview cards clamp into the viewport via --ea-preview-shift-x/y (edgeClampShift, 8px margin) applied after the side/vert transform.
- Browse All 15 is an Exploring-only ArchiveReader overlay from SPECIES + ARCHIVE_TRACES, preserving index across Enter Story; featured highlights are reader-scoped, from existing region/image metadata — no shared-record or globe edits.
- Archive Peek reuses the sequenced camera flight and marker preview registry for all records; one-shot preview waits for the live target pose and visibility, cancels on dismissal/manual input/return, and keeps an independent return control to preserve the reader index.
- Archive Peek layout is scoped by the home peek attribute and measured stage reserves; let the existing globe resize handling fit the expanded canvas without adding a camera controller or remounting WebGL.
- Stale-module recovery (reload once per 10s window) lives in the root route head().scripts early guard, before the entry bundle; never move it inside the bundle, which can't see entry-import failures.

- Scope preview ownership to the retained globe; clear on mode/selection/unmount; focus decorates markers only to prevent stale DOM and gray-out.
