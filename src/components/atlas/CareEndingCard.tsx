import { forwardRef } from "react";

type Props = {
  speciesName: string;
  onBackToStory: () => void;
  onReturnToEarth: () => void;
};

/** Reusable Care ending for any species story. */
export const CareEndingCard = forwardRef<HTMLHeadingElement, Props>(function CareEndingCard(
  { speciesName, onBackToStory, onReturnToEarth },
  headingRef,
) {
  return (
    <section aria-labelledby="care-heading" className="mt-12 border-t border-border pt-10 text-center">
      <h3
        id="care-heading"
        ref={headingRef}
        tabIndex={-1}
        className="scroll-mt-6 text-[11px] uppercase tracking-[0.25em] text-gold focus:outline-none"
      >
        Care for What Remains
      </h3>

      <p className="mt-6 font-display text-xl text-foreground/90">The Earth was never ours alone.</p>
      <p className="mx-auto mt-4 max-w-xs text-[15px] leading-relaxed text-muted-foreground">
        These lives are gone. But others still share this planet with us.
      </p>
      <p className="mx-auto mt-8 max-w-sm font-display text-3xl leading-snug text-foreground md:text-[34px]">
        Notice the life around you.
      </p>

      <p className="mx-auto mt-8 max-w-xs text-sm italic leading-relaxed text-foreground/80">
        Take a quiet moment to notice a bird, an insect, or a plant near you. Observe without disturbing it.
      </p>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onBackToStory}
          aria-label={`Back to the ${speciesName} story`}
          className="min-h-11 rounded-full px-5 text-sm text-foreground underline decoration-gold/60 underline-offset-4 hover:text-gold"
        >
          Back to Story
        </button>
        <button
          type="button"
          onClick={onReturnToEarth}
          className="min-h-11 rounded-full border border-gold/60 px-6 text-sm tracking-wide text-foreground transition-colors hover:bg-gold/10"
        >
          Return to Earth
        </button>
      </div>
    </section>
  );
});
