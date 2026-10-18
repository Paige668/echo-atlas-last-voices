# Opening preview · automatic retirement
- [x] Retire only the automatic Kauaʻi preview after 5 seconds; pause while inspecting it, dismiss on story intent or globe input, preserve manual previews and Replay.
- [x] All 143 tests pass; live Opening verified approximately 5-second retirement, hover hold, story hover, wheel dismissal, entry/return without reopening, Replay and mobile reduced motion. Automatic build OK; no publishing.

# Final pre-submission UX patch
- [x] Reveal Featured Stories 400ms after actual preview without shortening Opening; retire Skip at that transition.
- [x] Retain Cornell connection feedback and selected-record fallback; verified Discover, Remember, returns, silent exit, Skip and reduced motion. All 131 tests pass; automatic build OK. Cornell verification may still block playback; no publishing.

# Encounter timeline · drag listener lifecycle
- [x] Keep window-level dragging and normal end/cancel behavior; dispose identical listener references on replacement and unmount without state writes during disposal.
- [x] 127 tests passed, including end/cancel, repeated starts, same-reference disposal and mid-drag unmount; live mouse drag/pointerup and closing with pointer held left zero drag listeners and no page errors. Automatic build OK; no visual or navigation changes.

# Archive Reader · accessible focus management
- [x] Retained initial Close focus, added bidirectional Tab/focus containment, and applied inert/aria-hidden to existing background siblings only; no CSS, content, animation or layout changes.
- [x] Escape/close restore Browse Archive; Species Index Escape still closes the index first, and story/peek handoffs retain record context without premature trigger focus.
- [x] 43 focused tests passed; live Chromium verified 25 Tabs in each direction, 30 Tabs with index open, index jump, both close paths, background isolation and story/globe return with no page errors; automatic build OK. Screen-reader speech output remains a manual check.

# Kauaʻi ʻōʻō · authoritative film replacement
- [x] Cornell policy permits non-commercial embeds, but record-specific official HTML and demo eligibility remain unverified; selected the static official-link fallback.
- [x] Replaced only the main Kauaʻi exhibit with its already-approved public-domain photograph (not a film still), corrected excerpt/full-film references and removed the unverified YouTube candidate; other species/timelines unchanged.
- [x] Desktop/mobile browser checks passed: loaded photograph, unchanged 16:9 player bounds, Discover/Remember flower persistence, Focus Mode, credits and return. Official link opens the exact Cornell URL, but Cornell's anti-bot protection prevents automated record/playback verification; no embed or rights claim, no publishing.

# Living Voices pill · lighter dropdown chip
- [x] Lightened the chapter dropdown pill: frost fill 74%→46% opacity, panel/item padding trimmed (39.3px→26px tall), label 12px→11px and badge 8.5px→8px; structure, trigger, open-above placement, 15-record data and navigation untouched.
- [x] Protected legibility on the lighter fill: item ink raised to `--homepage-ink-strong`, "Coming Next" set in a new deep-green `--living-green-ink` on a near-white chip; browser-verified open/hover/tap at 1280×800 and 390×844, 109 tests and automatic build OK.

# Earth · unexpected gray-out repair
- [x] Remove preview-triggered gray veil/desaturation and localize preview ownership; dismiss on mode/selection changes and unmount without rebuilding Earth.
- [x] 109 tests pass; browser verified hover→Home→Exploring, natural Opening preview/Escape, Archive Peek/return, and mobile reduced motion with neutral canvas color/opacity and no page errors; automatic build OK.

# Landing/Exploring · chrome label colors
- [x] Applied the approved chrome palette: THE LAST VOICES #DBE5EC at weight 500 (letter-spacing kept), Replay Opening #C3D3DF at weight 400 with a matching quiet circled play border, Featured Stories #F5F3EF (600, gold rule unchanged), Browse Archive #F5F3EF bold 700 on a deepened dark navy pill with luminous gold icon and chevron.
- [x] Recolored only the "Atlas" lettering pixels of the header/Opening logo to the headline gold #e2b65c (new asset echo-atlas-logo-light-v2.png), protecting the warm sound-line pixels so the bird emblem and its lines are untouched; verified by pixel diff and vision read.
- [x] Browser-verified computed colors/weights at 1280×800 and 390×844 with no console errors; 107 tests and automatic production build pass. Layout, cards, globe, Opening and Archive behavior unchanged.

# Earth · natural illumination refinement
- [x] Replace matte rim with two reversible additive atmospheric shells and a restrained map-gated neutral dark-ocean shader lift; preserve layout and interactions.
- [x] All 107 tests and automatic production build pass; desktop/mobile Landing, Exploring, rotation/zoom, Archive Peek and exact-index return verified on one retained canvas, including mobile reduced motion. No shader/runtime/network errors; software-WebGL capture warns about GPU readback stalls, physical-device performance remains unmeasured.
- [x] Replaced stronger-blue CSS grading with view-dependent surface light wrap, a thin softly fading optical shell and lower bump relief; background/layout, NASA texture and globe lifecycle preserved. No unverified cloud asset added.
- [x] Browser-verified desktop/mobile Landing/Exploring and rotation with one renderer and all 15 markers; no page errors. All 107 tests passed, final material/lifecycle tests passed after rim polish, automatic production build OK.
- [x] Lift existing ambient fill only (1.08π→1.55π); preserve background, halo, texture, directional highlights and all camera/marker behavior.
- [x] Browser-verified desktop/mobile Exploring and rotation with one canvas, all 15 markers and no page errors; matched ocean sample lifted from RGB (0,33,78) to (1,42,94). All 105 tests pass and automatic production build reports OK.

# Archive · quick species index dropdown polish
- [x] Compacted the index into a lighter menu: 28px rows with tighter padding, 288px/44vh list, 16px corners on the warm off-white panel with a delicate border and subtle shadow, pale blue-gray selected row with a small gold check, and a very thin 6px scrollbar that stays quiet at rest and darkens only on hover or keyboard focus; added the English "Scroll for more species" cue that hides at the last record.
- [x] Verified 15 rows, in-viewport placement, selected styling, cue hiding, click-to-jump to 06 / 15 and automatic closing at 1280×800, 820×1180 and 390×844 with no page errors; 105 tests and automatic build pass. Archive cards, Globe, Opening and keyboard navigation untouched. Pre-existing (untouched, reported): on phones the header counter "01 / 15" wraps to two lines because the header row is over-subscribed.

# Exploring · Featured Stories globe link
- [x] Bottom rail lowered: globe hint, Back to Home link and Archive Peek return pill share one --ea-bottom-rail (55px→24px) so the hint clears the Earth's glow; desktop 1191×637 and mobile 390×844 verified (mobile stack unchanged), no page errors; 104 tests and build pass.
- [x] Archive Peek return control: single fixed bottom-left pill, card-following placement removed (helper + test deleted); fixed position verified after preview dismissal and Escape return to the exact record on desktop 1191×637 and mobile 390×844 with no page errors; 104 tests and automatic build pass.
- [x] Archive Peek composition: centered existing globe in a full-width stage, reclaimed hidden helper space, refined glass return control and grouped actions; Featured/Trace previews and return verified desktop/mobile, existing tests pass. Opening and camera mechanisms unchanged.
- [x] Archive Peek refinement: readable ink button, existing one-shot preview after focus, independent bottom-left return; all 15 Featured/Trace records verified on desktop/mobile, dismissal and exact-index return, manual-flight interruption and rapid return/retarget passed; 103 tests and automatic production build passed. Opening unchanged.
- [x] Implement mouse-only accordion and existing-camera hover focus with marker halo, preserved zoom/orientation and manual interruption.
- [x] Browser-verified all three focused markers near globe center, 112px/40px accordion rows without overlap, rapid hover switching, retained orientation after leave, interrupted flight/manual drag and zoom, all three desktop clicks and mobile touch entries; 82 tests and automatic production build pass. Opening files untouched and existing Opening regression tests pass.

# Opening · Final targeted refinements
- [x] Refine only the flight slogan: enter with bird appearance, larger beneath its initial position, hold until arrival and fade before the preview; desktop/mobile animation samples verify opacity through arrival and zero at 6000ms, automatic preview and Replay/Skip remain intact, no page errors; all 76 tests and automatic production build pass.
- [x] Reuse the approved homepage logo at the existing Opening footprint; update the two requested narrative lines.
- [x] Add the two-second flight slogan within the unchanged 2.5-second flight; desktop/mobile full journey, automatic Kauaʻi preview, Skip, Replay and silent landing exit verified without page errors. All 74 tests and automatic production build pass.

# Archive · exhibition cards
- [x] Refined and installed the horizontal bird-letter homepage logo and matching favicon; verified clear desktop/tablet/mobile headers, Exploring/return navigation, 20 regression tests and clean automatic build.
- [x] Reduced the homepage header logo ~29% (desktop 210→150px, phone 156→112px) so it no longer competes with the headline; bird, lettering, colours and gold sound marks untouched; measured at 1280/1191/834/390, 73 tests pass, build OK.
- [x] Replace long summaries with 2–3 existing-information highlights and retain key facts, sources and Featured Story links.
- [x] Move navigation to circular side arrows; all 15 records verified at 1440×900, 1102×637, 834×1112 and 390×844 with images loaded, source URLs retained, no desktop/tablet overflow or runtime errors. All three Enter Story/return flows preserve index; 72 tests pass and automatic build is clean.

# Build 05A.2
# Opening → Kauaʻi automatic preview
- [x] Natural journey completion signals natural=true (Skip/Escape/recovery signal false); AtlasHome increments a one-shot autoPreviewNonce only on natural completion; Replay resets it.
- [x] EarthGlobe waits for the Kauaʻi marker to be visible (rAF poll, 4s cap), then reuses the existing marker preview show(); remaining 14 markers keep their background reveal. Dismissal: Escape, pointer down outside the card, marker/card click into the Encounter, or leaving Exploring. Never re-fires on rerenders; closing the Encounter does not reopen it.
- [x] Narrow-viewport edge guard: --ea-preview-shift-x/y clamp (edgeClampShift, 8px margin) keeps the whole card on screen on all preview placements.
- [x] Verified live: desktop 1440×900, mobile 390×844, tablet 1058×640 dpr=2 — auto preview appears after natural completion, fully inside viewport; Skip and Explore-without-sound show none; Replay+natural shows it again; Escape dismisses; card click opens the Encounter; closing it does not reopen the preview; no page errors. 63 tests pass, build OK.

# B04 follow-up · Tablet Landing only
- [x] Separate tablet Landing text and Earth: measured stacked area at 768–899px, disjoint right canvas at 900–1199px; desktop/mobile and shared camera unchanged, Opening explicitly excluded.
- [x] Screenshot and projected-sphere clearance verified at 768×800, 820×820, 834×640, 900×800, 1024×768 and 1100×800; live resize through mobile/tablet/desktop remains clear. Fresh-entry desktop/mobile bounds match baseline; Exploring 15 markers and Opening/Skip verified without page errors. All 51 tests and automatic build pass; physical tablet acceptance remains manual.
# B04 final · Tablet Landing measured regions
- [x] Replaced the fixed 520px offset with measured disjoint regions: stacked (text above Earth) for portrait/narrow tablets (w<900 or h>=w) via data-tablet-stack, measured --globe-left (message right edge + 24px) for landscape 768–1199px. No fixed offsets, no camera/WebGL changes.
- [x] Rendered-sphere pixel verification (canvas on/off diff, dpr-corrected) at real Lovable tablet config 834×640 dpr=2, 768×1024, 1024×768, 1180×820, plus device switching Desktop→Tablet, Mobile→Tablet, Tablet→Desktop→Tablet, Tablet→Exploring→Landing: no overlap with headline, subtitle or Begin Exploring anywhere; sphere 197–472px, 60–106px clearance. Desktop 1440×900 and mobile 390×844 baselines unchanged. All 51 tests pass, build OK. Physical tablet acceptance remains manual.
# B03 / B04 / B05 · Targeted camera and mobile usability
- [x] Fit Exploring camera to usable canvas; restore default scale on entry/Encounter return without duplicate Opening focus. Camera requests retain monotonic identities across return and replay; live orbit and relative zoom survive resize.
- [x] Reserve header/helper space, remove mobile CTA containing-block defect, and expose mobile Encounter navigation promptly independently of media readiness; existing desktop composition and Featured navigation retained.
- [x] All 51 tests and automatic production build pass. Browser checks at 1440×900, 1280×800, 1058×640, 390×844 and 375×667 confirm unclipped Earth, separated heading/CTA/helpers and all 15 marker elements; explicit focus, Encounter return, resize/fullscreen, Skip/Replay, completed Kauaʻi Opening and reduced motion verified without page errors. Physical-phone touch/pinch, browser-specific GPU behavior and subjective size acceptance remain manual.
# B01 · Targeted homepage resilience
- [x] Synchronize Opening initialization and recover interrupted automatic transitions without advancing user-choice scenes.
- [x] Preserve positive globe dimensions; real WEBGL_lose_context loss/restoration verified on the same canvas, with textured Earth visible afterward and navigation accessible throughout.
- [x] All 41 tests and automatic production build pass; browser-verified first/returning visits, silent exit, replay/skip, frozen journey recovery, Encounter return, fullscreen, zero-size retention, portrait/landscape resize and reduced-motion completion. Physical-device acceptance and browser-specific GPU recovery remain unverified; the original intermittent failure is not proven fully resolved.
# Stage 8.5 · Remember header and return
- [x] Refine only the top Remember label to 20px medium DM Sans in existing gold; remove decorative topbar click interception and restore the species panel on same-species return without closing the Encounter.
- [x] All three species verified at 1058×640 and 390×844: same-species media/navigation restored, saved flowers preserved, Discover/credits, layered Escape and X work with no page errors. All 33 tests pass; automatic production build OK. Opening, globe, media sources, timelines and RemembranceBlock untouched.
# Stage 8.5 · Focused Opening polish
- [x] Rename the recording continuation to Continue the Story; preserve explicit choice and external-tab behavior.
- [x] Extend the existing bird to 1.3s appearance, 2.5s flight and 0.5s dissolve; coordinate veil over 5.6s and retain 320ms marker cadence.
- [x] 18 focused tests pass; automatic production build OK. Desktop/mobile-emulated full journey, external tab without advancement, reduced-motion completion, Skip/Replay/direct landing verified without page errors. Existing silhouette, narrative holds and Stage 6 code untouched. Physical-device pacing remains unverified; software WebGL can delay captured frames, and existing large-desktop globe framing is retained.
# Opening · Recording choice and journey refinements
- [x] Move official recording access to a user-controlled Voice choice; retain revelation attribution and approved holds.
- [x] Slow canonical marker cadence to 320ms and smoothly brighten the isolated Opening veil over 4.8s from flight start; existing museum background paints beneath it without exposing homepage chrome. Last marker fade completes before the 7550ms handoff.
- [x] All 19 tests pass; automatic production build OK. Desktop 1058×640, mobile-emulated 390×844 and reduced-motion flows verified: external archive tab, explicit Continue, attribution without link, progressive background opacity/marker counts, all 15 restored, Replay/Skip/direct landing, no page errors. Stage 6 globe, marker data/styles, encounters and remembrance code untouched; physical-phone pacing and external recording playback remain unverified.
# Stage 7C · Final Opening
- [x] Finalize automatic silent story while preserving approved title motion and silence/revelation timings; Begin the Story replaces Listen and the Voice title holds for 3100ms without a simulated player or Continue.
- [x] Add original SVG bird-to-Kauaʻi crossfade and canonical existing-marker reveal (2400ms bird, 500ms Kauaʻi pause, 200ms subsequent markers; 5900ms handoff). Existing marker elements use optional inert/visibility gating, stable factory and preserved hemisphere rules; skip/replay/unmount clean up.
- [x] Verify desktop 1058×640, touch-emulated 390×844, reduced-motion completion, Skip/Replay/direct landing and encounter return with no page errors; focused tests and automatic production build pass. Software WebGL/screenshot stalls can delay or batch animation frames; physical-device pacing and exact visual handoff still need user review. Existing mobile Earth framing retained, not redesigned.
# Opening Visual Refinement · Version A
- [x] Rajdhani Light (300) on cinematic Opening statements only; Dark Ocean Horizon background replaces the concentric ripple motif; Voice scene keeps a single glowing wave line (rings removed); scene order, first-visit, Replay/Skip, Earth crossfade unchanged. 18 tests pass, build OK, browser-verified invitation/voice/earth handoff with no page errors.
- [x] Typography hierarchy: Rajdhani Light kept for the large cinematic statements only; all smaller Opening UI text (Skip, Listen, Explore without sound, Continue, Voice note, source credits) back to readable Manrope; serif wordmark unchanged. "No other voice answered." hold shortened to 1.6s rise + ~2.0s readable (OPENING_SILENCE_MS 3600). Horizon strengthened to five visible misty bands with darker near-water silhouettes; glow now secondary. 18 tests pass, build OK, browser-verified with no page errors.
- [x] Final refinements: horizon bands strengthened again (clearer sea/horizon layering); "No other voice answered." now 1.6s rise + ~1.5s hold (3100ms); revelation 1.6s rise + ~1.8s hold (3400ms). "Explore without sound" now exits the Opening immediately to the normal landing homepage (marks seen, no narrative); silent narrative path removed. 18 tests pass, build OK, browser-verified: landing hero shown, opening gone, no page errors.
# Stage 7 · Opening corrections
- [x] Simplified invitation; Manrope narrative titles scoped to Opening, wordmark/dark atmosphere unchanged; credits and archive link only in Revelation.
- [x] Inspected audio/rights: no direct audio asset or direct-playback/editing authorization. Listen shows an honest unavailable-audio disclosure, waits for the silent choice, and never plays a waveform or auto-advances. 17 tests pass; desktop 1056×640 and mobile 390×844 verified, including repeated replay, Skip/Escape, returning visits and reduced-motion handoff; no page errors, build OK. Stage 6 code unchanged.
- [x] Direct Opening audio deferred by user for competition build; automatic silent story approved for Stage 7C.
# Stage 7B · The Unanswered Call
- [x] Add isolated first-visit invitation, listening-source fallback, silent narrative and safe exploring handoff.
- [x] Verify storage, consent, cleanup, keyboard/mobile flows and existing exploration; 12 tests passed, build OK, desktop 1058×637 and touch-emulated 390×844 checked. Cornell Opening-context permission unconfirmed, so link only. Report delivered; physical-device audio/screen-reader and exhaustive existing-flow checks remain manual. No Stage 7C.
## Final Stage 6 · Alagoas archive preview
- [x] Verify Cornell records and permissions: ML599346921 is a photograph; ML615114226 is video. Non-commercial embed eligibility and record-specific embed HTML unconfirmed. BirdLife's purported CC photo points to a Commons file deleted 13 March 2026 for copyright violation; no trustworthy reusable alternative established. No Cornell photograph copied.
- [x] Retain Alagoas text-only card with “View authentic photograph” linking to ML599346921; preserve “Last confirmed record: 2011”. Browser verified desktop 1058×637 and touch-emulated 390×844, keyboard tab/link opening, card edge guard, 3 featured + 12 trace elements and no page errors. Three tests passed; build OK. Embed fit not tested because permission gate is unmet. No Stage 7.
## Reversible ocean texture calibration
- [x] Preserve original NASA texture and accepted light background; calibrate ocean tones in a separate 4096×2048 texture.
- [x] Compare Atlantic, Indian and Pacific views under identical camera and lighting; visually review African/South American land and coasts, verify preview/hold/focus/return and encounter/Escape/back, and deliver comparison plus rollback report. No Stage 7 or Alagoas changes. Real-display brightness, touch, exhaustive marker/rotation/zoom checks and Discover/Remember regression coverage remain manual.
## Reversible homepage atmosphere experiment
- [x] Test a pale muted blue-gray background; retain dark gradient for reversal. Earth parameters, card palettes, assets, content and interactions unchanged. Verified at 1058×640: 3 featured + 12 archive elements, preview/hold/focus/return, encounter/escape/back; routing test passed, build OK, no page errors. Real-device palette and touch/all-marker checks remain manual; narrow-screen retained layout has an existing CTA/headline overlap and cropped globe. Stage 7 not started.
## Stage 6 · Earth brightness
- [x] Slightly lift existing ambient illumination; preserve textures, composition and interactions.
- [x] Verify normal Earth and featured-preview focus/return visually; report exact values and remaining verification limits. Browser confirmed 3 featured + 12 trace elements, hover photo, hold, focus return and keyboard encounter opening; real-device touch and full 15-marker interaction coverage remain manual checks.

- [x] Restore the Figma encounter composition and staggered entry.
- [x] Investigate Cornell film and apply the external-link fallback; official embed HTML and noncommercial eligibility remain unconfirmed.
- [x] Preserve Discover, Remember and Care; browser-check chapters, flower persistence, focus and return to Earth.
- [ ] Direct film playback — blocked on official embed HTML and confirmation of permitted noncommercial use.
- [ ] Globe marker and 3D rotation/zoom regression check — requires a browser/device capable of rendering the existing Earth scene.
# Build 05A.3
- [x] Side labels overlap player edges (50px), round X close, YouTube candidate player, Focus Mode keeps X.
- [x] YouTube candidate rejected by user: replace with Cornell official embed only if verified, otherwise an official-link static exhibit.

# Encounter refinement
- [x] Clarify the marker place label, lower the info card, and reveal X after side cards.
- [x] Add minimal mouse motion with reduced-motion opt-out and safe overlay dismissal.
- [x] Browser-check initial hidden X, dismissal exceptions, Discover/Remember/credits, Focus Mode, mouse motion and reduced-motion opt-out at desktop and narrow sizes; actual video playback and 3D marker rendering remain unverified.

# Build 05B · Discover timeline
- [x] Six-node Kauaʻi ʻōʻō timeline (drag, click, arrow keys), default 1975, synced media state + right card, More details, Remember at 2023, Focus Mode hides timeline.
- [ ] Real photo/audio/film embeds — blocked on confirmed official embed eligibility; archive links shown instead.

## Build 05B.3 — Cornell ML228099 embed (done)
- 1986 node uses official Cornell embed iframe (macaulaylibrary.org/asset/228099/embed); unmounts on year change (keyed by year), no autoplay; "Open original record" kept.
- Verified headless 1440×900: player loads with attribution (needs normal UA — Cornell bot check blocks plain headless), play advances 0:00→0:05, no card overlap, iframe gone after switching to 1987, no page errors.
- Untested: real-device audio out, phone layout of the embed.

## Build 05B.9 — wider 1986 Cornell player (done)
- 900×510 viewport; Discover side panels clear the frame in 1986 only. Rendered 812×460 @1440, 682×387 @1280, 401×228 @691. Narrow screens: the card still covers the timeline (existing issue).

## Build 05B.10 — media sizing
- 1975: 470×552 viewport, pale side margins nearly gone (no cropping). 2013: 900px tested, film picture only +3% with new pale bars → kept 640×570. 1987 map is height-limited (641×474), unchanged on desktop. Narrow: embeds/map capped above the info card.

# Stage 7B · Cinematic Opening Refinement
- [x] Dark blue-black (#071019) cinematic overlay scoped to .ea-opening; museum palette untouched.
- [x] Removed the intermediate "An archival voice" page; Cornell ML228099 is now a small secondary link only (no rights-cleared controllable audio; no iframe, no fake waveform).
- [x] Continuous scene: final text fades while the mounted Earth crossfades in beneath (1.4s opacity fade, onFading → exploring + globe-ready guard; no blank flash, no second Globe).
- [x] 13 tests pass; browser-verified at 1058×637: invitation, beats, crossfade, 15 markers, returning-visitor landing, no page errors. Manual: real-device feel, screen reader, mobile.
- [x] Stage 7C authorized by user; tracked in Final Opening tasks above.

# Stage 7B · Replay Opening fix
- [x] Added a quiet "Replay Opening" control in the homepage header: restarts the invitation instantly, works repeatedly without refresh or storage clearing; first-visit behavior unchanged.
- [x] 15 tests pass; browser-verified: first visit, skip, replay, silent-path completion, second replay + Escape, encounter close does not reopen, no page errors.

## U02–U04 Explorer navigation polish (done)
- Featured Stories: left-side vertical list on >=900px, bottom grid on narrow; Back to Home is a separate control; inline Globe hint pill. Verified 1440x900 / 834x640 dpr2 / 390x844; 63 tests + build OK. Physical-device acceptance manual.

# U05 · Remember page heading alignment
- [x] Nudged only the small gold "Remember" heading 16px right by adding `padding-left: 16px` to the existing `.ea-encounter.view-remember .ea-reading-header h3` rule in `src/styles.css` (line 330); the grid cell, the Back to exhibit button, the flower artwork and the poetic text keep their exact positions, and font family/size/weight/color/letter-spacing and vertical position are unchanged.
- [x] Measured +16.0px text shift with zero vertical and zero button/reading-space movement for Kauaʻi ʻōʻō, Thylacine and Lonesome George at 1440×900, 834×1112 and 390×844; header crops confirm no clipping, overlap or misalignment. All 66 tests pass, build OK. Pre-existing (untouched): the Discover/Remember navigation row stays visible at the left edge of the tablet/desktop reading view.

# Living Voices chapter dropdown polish
- [x] Removed the underline rule under THE LAST VOICES, dropped the leaf icon and the "A future chapter" line (panel now shows only Living Voices + COMING NEXT), shrank the panel to 183×39px anchored left-aligned under the 167px label area, and switched its fill to a semi-transparent pale blue-grey glass (blur 12px, thin ink border, soft shadow).
- [x] Hover/click/keyboard reveal, Escape/outside close, Living Voices entry and return unchanged; verified desktop 1280×800 (left edges aligned at x=890), tablet 834×1112 and phone 390×844 (right-anchored under 768px so it cannot overflow); 73 tests pass, build OK.
