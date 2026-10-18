# Echo Atlas

**The Earth was never ours alone.**

Echo Atlas is an interactive globe and digital archive that remembers vanished species through documented stories, archival evidence, sound, film, images, and place.

Rather than presenting extinction only as a statistic, the project invites visitors to encounter individual species, understand the traces they left behind, and pause to remember them.

Built for **Lovable SheBuilds Season 04** in the **Social Good** category.

> **Current status:** The submission build contains a curated, read-only archive experience covering 15 species. Three species currently have complete interactive encounters. Features described under “Future direction” are plans and are not currently available functionality.

## The idea

When a species disappears, what remains?

A recording. A photograph. A museum specimen. A place on the Earth. A memory held by another person.

Echo Atlas connects those fragments through an explorable globe and a quiet, museum-inspired experience:

**Explore → Encounter → Discover → Remember → Return to Earth**

The experience is intentionally non-linear. Visitors may explore stories in any order, skip the opening, choose a sound-free path, and return to the globe at any time.

## Current archive scope

Echo Atlas currently includes **15 extinct species**.

Three species have full interactive encounters:

- **Kauaʻi ʻōʻō** — Kauaʻi, Hawaiʻi
- **Thylacine** — Tasmania, Australia
- **Lonesome George** — Pinta Island, Galápagos

These featured encounters include a dedicated exhibit, a curated Discover timeline, archival media and sources, remembrance, and a return-to-globe journey.

The other **12 species are currently represented through shorter Archive Reader entries**. They are part of the current archive, but they do not yet have the same depth of research, media, timeline storytelling, or interaction as the three featured species.

Future versions will gradually expand these shorter entries into complete Species Encounters. The archive is also intended to grow beyond the initial 15 species as reliable scientific information, authoritative sources, and suitable media rights are confirmed.

## What is currently implemented

### The Unanswered Call

A skippable opening experience introduces the story of the Kauaʻi ʻōʻō through restrained storytelling, sound-aware and sound-free paths, an illuminated bird motif, and a transition back to Earth.

The opening supports:

- Replay
- Skip Opening
- Explore without sound
- Keyboard interaction
- Reduced-motion behavior
- A reliable route into the main experience

The opening is intended to guide the visitor’s emotions without restricting their freedom to explore.

### Interactive 3D Earth

The globe is both the main visual focus and the primary navigation system.

Visitors can:

- Rotate and zoom the Earth
- Select illuminated species locations
- Move between featured stories
- Return to the corresponding location through “View on Globe”
- Explore without following a required sequence

The Earth remains mounted while visitors move between the main archive states, helping preserve interaction continuity and the visitor’s sense of place.

### Featured Stories

The featured-story cards provide direct access to the three complete interactive encounters:

- Kauaʻi ʻōʻō
- Thylacine
- Lonesome George

Selecting a story also connects the story to its geographic location on the globe.

### Browse Archive

The Archive Reader introduces all **15 species** through reading cards, page navigation, a Species Index, and quick jumps between entries.

The archive is designed for both sequential reading and direct access. Visitors can browse from page to page or use the index to move to a specific species.

The 15 archive entries do not all have the same level of detail as the three featured interactive encounters. This distinction is intentional and reflects the current scope of the project.

### Species Encounter

Each featured species has a dedicated exhibit space containing:

- A central archival exhibit
- Concise species identity and scientific context
- Discover and Remember entry points
- Access to sources and credits
- Navigation to related evidence
- A route back to the corresponding location on Earth

The exhibit is designed around one primary piece of evidence at a time, rather than presenting a dense collection of competing panels.

### Discover

Featured species include curated evidence timelines with available combinations of:

- Historical photographs
- Archival film
- Recorded sound
- Museum and scientific records
- Habitat and field documentation
- Extinction-status records
- Links to original or authoritative sources

The Discover experience combines three internal storytelling themes:

- **A Life** — how the species lived
- **A Connection** — how people encountered, recorded, or affected it
- **An Echo** — what evidence and meaning remain

These themes guide the curation, but they are presented as one connected archive experience rather than separate required chapters.

Evidence is presented in context. Unknown or uncertain dates are identified as such rather than converted into definitive claims.

### Remember

Visitors can leave a flower for a featured species.

After a flower is placed, the remembrance state is stored locally on the visitor’s device through `localStorage`.

This interaction is:

- Optional
- Private to the current browser
- Stored separately for each species
- Not connected to an account
- Not synchronized between devices
- Not represented as a public participation count

The remembrance experience does not claim that an extinct species can be recovered or directly protected. Its purpose is to acknowledge that the species existed and that its story still matters.

### Living Voices — Coming Next

Living Voices is currently a **read-only concept preview**.

It represents the future-facing part of Echo Atlas: moving from remembering vanished species toward observing and caring for the animals and other living nature that still surround us.

The current build does **not** include:

- User accounts
- Observation uploads
- Image or audio submissions
- A submissions database
- A public community feed
- Expert review
- AI species identification
- Research-data publication

No fictional observations, fake upload confirmations, or simulated expert-review states are presented as real functionality.

## Project structure

```text
src/
├── components/
│   ├── atlas/          Core Echo Atlas experiences
│   └── ui/             Reusable interface primitives
├── data/               Species, archive, timeline, and source data
├── assets/             Project images and asset metadata
└── test/               Interaction and regression tests

public/
└── textures/           Earth textures and public visual assets
```

Important Atlas components include:

- `OpeningExperience` — opening narrative and transition
- `AtlasHome` — top-level experience state and navigation
- `EarthGlobe` — 3D Earth and species markers
- `ArchiveReader` — 15-species reading archive and index
- `SpeciesEncounter` — featured species exhibit
- `TimelineVisual` — Discover timeline media
- `RemembranceBlock` — local remembrance interaction
- `LivingVoices` — current Coming Next preview

## Technology

Echo Atlas is built with:

- TanStack Start
- React 19
- TypeScript
- Vite
- Tailwind CSS
- Three.js
- `react-globe.gl`
- Radix UI primitives
- Vitest
- Testing Library

The current submission is primarily a client-side, structured-content experience. It does not require authentication or a project database.

## Accessibility and interaction

The project includes support for:

- Keyboard navigation
- Visible focus behavior
- Escape-key closing
- Modal focus containment
- Focus restoration after overlays close
- Sound-free entry
- A skippable and replayable opening
- Reduced-motion preferences
- Accessible control labels
- Media fallbacks
- Original-source links

These measures improve access but do not replace testing with multiple browsers, screen readers, and physical devices.

## Content integrity and media

Echo Atlas prioritizes authoritative records, transparent attribution, and honest uncertainty.

Where suitable official embedding is available, archival media may be presented within the experience. Otherwise, the project links visitors to the original source rather than downloading, rehosting, or recreating the material.

Source information is available inside the relevant encounters and Sources & Credits views.

The project does not:

- Generate imitations of extinct animal calls
- Present AI-created media as historical evidence
- Turn uncertain dates into confirmed facts
- Treat community memories as scientific proof
- Claim institutional approval that has not been established

Third-party media remains subject to the terms and rights of its original provider. Inclusion in this repository should not be interpreted as a general license to reuse that media elsewhere.

## Current limitations

### Only three complete Species Encounters

Echo Atlas currently contains 15 species, but only three have complete interactive encounters.

The remaining 12 are available through shorter Archive Reader entries. They do not yet include the same level of timeline storytelling, archival media, source detail, or interaction.

This is a scope decision, not an indication that those species are less important. Each complete encounter requires additional scientific research, source verification, media selection, rights review, writing, implementation, and accessibility testing.

### Archival sound in the opening

The opening does not currently use a separately edited and locally hosted excerpt of the Kauaʻi ʻōʻō archival recording.

Permission to create and publish a custom excerpt could not be confirmed within the build period. A future version may introduce a carefully selected excerpt only after the necessary reuse and presentation permissions are secured.

The project does not generate or imitate the call of an extinct animal as a replacement.

### External media availability

Some archival material depends on external source platforms and their embedding policies.

Availability may therefore depend on:

- The visitor’s network
- Browser privacy settings
- Third-party cookie or media restrictions
- The continued availability of the source platform
- The source provider’s embedding policy

Original-source links remain available where possible.

### Local remembrance only

A flower is remembered only in the current browser through `localStorage`.

It is not synchronized between devices and does not represent a public participation count, user account, or cloud record.

### No community data collection

Living Voices does not currently accept photographs, recordings, locations, personal memories, or personal information.

The current preview must not be interpreted as a working submission service.

### No expert-review workflow

There is currently no expert-review dashboard, moderation system, or institutional verification process.

The project does not claim that specialists are reviewing observations or that any community material has been accepted as scientific evidence.

### No AI archive assistant

The proposed AI archive guide is not part of the current build.

No prewritten FAQ, simulated chat, or static response system is presented as artificial intelligence.

## Future direction

### 1. Complete the existing 15-species archive

A primary next step is to develop full interactive encounters for the 12 species currently represented by shorter Archive Reader entries.

Each expanded encounter may include:

- A dedicated exhibit
- A curated evidence timeline
- Historical images, film, or sound where rights allow
- Scientific and museum documentation
- Clearly attributed sources
- Discover and Remember experiences
- A return-to-globe journey
- Keyboard, mobile, and reduced-motion support

The long-term goal is not to complete these pages as quickly as possible, but to represent every species carefully and responsibly.

### 2. Add more species

After expanding the initial archive, Echo Atlas is intended to grow beyond its current 15 species.

Future additions may include more extinct species, threatened living species, and species whose extinction status remains scientifically uncertain.

A species should be added only after its status, story, evidence, source attribution, and media rights have been properly reviewed.

The archive should grow through quality and trust, not through an arbitrary species count.

### 3. Living Voices

Living Voices is planned as a careful way for people to document the animals and other living nature around them.

A future first observation could include:

- One photograph the contributor has the right to share
- A short observation or personal memory
- An observation date or approximate period
- A broad city or regional location
- An optional species name, including “Unknown”
- Optional recorded sound when suitable
- Clear consent and source information

Precise locations for sensitive or threatened species should not be exposed publicly.

Before uploads are enabled, the project would need:

- Private storage
- Server-side validation
- File-size and file-type checks
- Location and EXIF metadata protection
- Rate limiting
- Abuse prevention
- Consent and privacy notices
- Data-retention and deletion procedures
- Clear separation between private submissions and published records

If these safeguards cannot be implemented and tested, Living Voices should remain a read-only concept.

### 4. Community and expert review

Future observations should not automatically become scientific evidence.

A later review model could distinguish clearly between:

- **Community Observation**
- **Pending Review**
- **Expert Reviewed**
- **Scientific Evidence**

Qualified reviewers could help assess:

- Species identity
- Media authenticity
- Observation reliability
- Sensitive-location risks
- Whether a record is suitable for publication
- Whether the evidence may have research value

This would require genuine experts or institutional partners, a transparent review process, and responsible data governance.

None of those relationships or systems are claimed in the current version.

### 5. Ask the Archive

A future **Ask the Archive** feature could help visitors ask natural-language questions about species, places, archival evidence, and extinction history.

To be trustworthy, it should:

- Answer from a defined collection of vetted sources
- Provide citations to the underlying archive records
- Separate documented facts from uncertainty
- Avoid inventing animal behavior, dates, causes, or conservation outcomes
- Keep API keys and model access on a trusted server
- State when the archive does not contain enough evidence to answer
- Distinguish archival evidence from interpretation
- Avoid presenting AI output as expert or scientific verification

The goal is not an unrestricted chatbot. It is a source-grounded archive guide that helps visitors understand evidence and continue exploring.

### 6. Broader collections

Future collections may include:

- **The Last Voices** — confirmed extinct species and lineages
- **Living Voices** — animals, plants, and ecosystems still around us
- **Fading Voices** — living species under severe pressure
- **The Uncertain Silence** — species whose extinction status remains scientifically uncertain
- **Living Voices Community** — carefully governed public or private observations

These collections would require different scientific, privacy, moderation, and rights standards.

### 7. Licensed archival audio

With appropriate permission, future versions may incorporate carefully selected archival sound excerpts directly into the opening and species encounters.

Any future implementation should preserve:

- Full attribution
- Historical context
- Transcripts or captions
- Sound-free alternatives
- Original-source links
- Clear separation between authentic animal recordings and human narration

### 8. Education and research pathways

Longer-term possibilities include:

- Responsible wildlife-observation guidance
- Advice for recording natural sound without disturbance
- Education about urban wildlife and habitat protection
- Collaboration with museums, archives, conservation organizations, or researchers
- Carefully governed research exports
- Ethical spatial and temporal analysis of verified observations

These possibilities depend on verified partnerships, privacy safeguards, scientific review, and sufficient data quality.

Echo Atlas does not currently claim research impact, conservation outcomes, or institutional collaboration.

## Local development

This project uses Bun.

Install dependencies:

```sh
bun install
```

Start the local development server:

```sh
bun run dev
```

Create a production build:

```sh
bun run build
```

Run the test suite:

```sh
bun run test
```

Run linting:

```sh
bun run lint
```

## Design principles

- **Guide the emotion. Preserve the freedom.**
- **One Earth. One Focus. A World of Stories.**
- Use authentic evidence rather than simulated history.
- Make uncertainty visible.
- Never present generated animal sound as an archival recording.
- Keep remembrance separate from claims of conservation impact.
- Treat community observations as observations, not automatic scientific evidence.
- Prefer a transparent source link over an unverified media embed.
- Expand the archive carefully rather than quickly.
- Preserve access to the core experience without requiring an account, payment, or personal data.

## Closing thought

**Their voices have fallen silent. But in you, they echo still.**

Echo Atlas begins with remembrance, but its longer-term purpose is attentiveness: to notice what has disappeared, understand what remains, and care more deeply for the life still sharing this Earth.