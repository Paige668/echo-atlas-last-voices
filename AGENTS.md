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

- Keep Encounter and its tokens/fonts isolated from Earth, with on-demand reading views.
- Use an intrinsically sized transparent homepage-header logo and its bird as favicon; leave Opening/chapter branding isolated.
- Keep reading-view return controls unobstructed by decorative chrome and restore the existing species context on Back to exhibit; the Encounter and selected species stay mounted.
- Encounter closes only via the round X or top-layer Escape (never background clicks), and timeline drags use window-level pointer listeners so lost pointer capture cannot break or close them; apply mouse parallax through local translation variables with reduced-motion opt-out.
- Treat official archival player integration as a verification gate: require official embed HTML and applicable reuse eligibility, otherwise show the original source link with approved supporting evidence, never a guessed iframe URL.
- Apply Earth illumination tuning to existing light instances after globe readiness; retain the renderer and directional light so adjustments do not rebuild WebGL or alter highlight placement.
- Scope homepage atmosphere experiments to the homepage gradient and direct chrome selectors, keeping the accepted dark gradient named for reversal; shared card and encounter tokens must not inherit experimental text colors.
- Produce Earth texture calibrations offline with a geographic land guard and deterministic pixel math, serve a separately named CDN asset, and retain an explicit original-texture switch; this preserves recoverability and avoids runtime effects or generated geography.
- Keep external photograph fallback metadata on archive records and render source links without fetching the media; scope link focus handling and edge guards to those records so other markers and previews remain unchanged.
- Keep first-visit Opening in an isolated overlay with safe storage helpers and a single completion handoff to AtlasHome exploring mode; keep the existing globe mounted and inert beneath it to avoid rebuilding WebGL or altering existing navigation.
- Keep Opening's external recording choice user-controlled, with timer-driven scenes afterward and no in-page player; this avoids unverified media rights and playback claims.
- During Opening's journey, expose only the existing museum underlay background and globe beneath its fading veil, keeping homepage chrome inert and hidden until completion; this prevents a hard background switch without changing Stage 6 styling.
- Decorate existing globe HTML markers through an optional Opening reveal count and inert/visibility gating, leaving hemisphere visibility and normal marker handlers owned by the globe; this isolates the cinematic sequence without extra objects or WebGL rebuilds.
- Coordinate the Opening journey overlay with the existing explicit camera focus and marker DOM bounds, with an approximate CSS endpoint and timer-based completion; this keeps the lightweight bird handoff recoverable when animation events fail.
- Derive Opening bird, marker handoff and completion timing from the phase constants and pass total animation durations to scoped CSS variables; this prevents CSS playback and marker timers drifting apart.
- Resolve first-visit storage before paint on the client-only homepage; only automatic Opening stages have wall-clock resume/deadline recovery so visitor choices never time out.
- Preserve the globe's last positive container size and retain the recovery extension while healthy for one context-restore request on the existing Three renderer; keep navigation available without remount/retry loops.
- Fit the existing globe camera to its measured canvas and perspective FOV; discrete Exploring requests restore scale, while resize preserves orientation and relative user zoom without remounting WebGL or replaying Opening focus.
- Reserve measured homepage chrome space outside the globe canvas; mobile Encounter navigation reveals independently of media readiness so slow embeds cannot block exit or reading views.
- Tablet Landing only: measure disjoint regions (data-tablet-stack in portrait/narrow, --globe-left from the landscape message column); never use fixed offsets or change shared camera/Exploring/Opening layouts.
- Opening completion carries a natural flag: only uninterrupted journey completion may request the one-shot Kauaʻi auto-preview (autoPreviewNonce); Skip, Escape, Explore-without-sound and B01 recovery pass false. The globe reuses the existing marker preview show/hide registry and dismisses the auto-preview on Escape, outside pointer down, or Encounter entry.
- Floating marker preview cards clamp into the viewport via --ea-preview-shift-x/y (edgeClampShift, 8px margin) applied after the side/vert placement transform.
- Browse All 15 is an Exploring-only ArchiveReader overlay from SPECIES + ARCHIVE_TRACES; preserve index across Enter Story. Scope featured highlights to the reader; derive archive highlights from existing region/image metadata without editing shared records or the globe.
- Stale-module recovery (reload once per 10s window) lives in the root route head().scripts early guard, before the entry bundle; never move it inside the bundle, which cannot see entry-import failures.
