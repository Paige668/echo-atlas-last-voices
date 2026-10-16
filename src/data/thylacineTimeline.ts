import hobart1928 from "@/assets/thylacine-hobart-1928.jpg.asset.json";
import hobart1933 from "@/assets/thylacine-hobart-1933.jpg.asset.json";
const COMMONS_1933 = "https://commons.wikimedia.org/wiki/File:ThylacineHobart1933.jpg";
import type { TimelineEvent } from "./kauaiTimeline";
// Thylacine Discover timeline (Stage 5A). Copy and sources from the Stage 5A brief.
// The NFSA film is presented as a record card with an external link; no unofficial video embed.

const COMMONS_1928 = "https://commons.wikimedia.org/wiki/File:Thylacinus_cynocephalus_at_Hobart_Zoo_1928.jpg";
const NFSA_FOOTAGE = "https://www.nfsa.gov.au/stories/articles/tasmanian-tiger-last-known-footage-thylacine";
const NFSA_COLOUR = "https://www.nfsa.gov.au/stories/articles/colourised-footage-last-tasmanian-tiger";

export const THYLACINE_PHOTO_1928 = {
  src: hobart1928.url,
  alt: "Historical photograph of a thylacine standing at Hobart Zoo",
  credit: "Harry Burrell · Australian Museum Archives · Public domain",
  url: COMMONS_1928,
};

export const THYLACINE_TIMELINE: TimelineEvent[] = [
  {
    year: "1928", kind: "A Life Documented", title: "A Life Documented",
    description: "Historical photographs taken at Hobart Zoo preserve the appearance of the thylacine while it was still alive in captivity.",
    label: "Historical photograph · Hobart Zoo",
    media: { type: "Historical photograph", label: "Thylacine at Hobart Zoo, c. 1928", meta: ["Harry Burrell", "c. 1928", "Australian Museum Archives / Wikimedia Commons", "Public domain"], url: COMMONS_1928, image: { src: THYLACINE_PHOTO_1928.src, alt: THYLACINE_PHOTO_1928.alt, credit: THYLACINE_PHOTO_1928.credit, fit: "contain" } },
    source: { label: "Wikimedia Commons · Hobart Zoo 1928", url: COMMONS_1928 },
    detail: "This is a historical photograph of an animal in captivity, not a record of the species in the wild.",
  },
  {
    year: "1935", kind: "The Last Known Film", title: "The Last Known Film",
    description: "The last known surviving moving images of a thylacine were preserved in the 1935 travelogue Tasmania the Wonderland.",
    label: "Historical film · NFSA",
    // No official NFSA embed player was found on the article page, so the film is linked externally (Option B).
    media: { type: "Historical film", label: "Tasmania the Wonderland · 1935", meta: ["NFSA", "1935", "Last known surviving moving images"], url: NFSA_FOOTAGE, image: { src: THYLACINE_PHOTO_1928.src, alt: THYLACINE_PHOTO_1928.alt, credit: "Harry Burrell · Public domain", fit: "contain", caption: "Archival photograph, c. 1928 · historical context, not a still from the 1935 film", link: { label: "Watch Original Footage", url: NFSA_FOOTAGE } } },
    source: { label: "NFSA · Last known footage of a thylacine", url: NFSA_FOOTAGE },
    detail: "This is the last known surviving film footage of a thylacine. It is not evidence that the species survived after 1935.",
  },
  {
    year: "1936", kind: "Protection Came Too Late", title: "Protection Came Too Late",
    description: "The last known captive thylacine died in Hobart on 7 September 1936, shortly after the species received legal protection.",
    label: "Historical record · extinction remembered",
    media: { type: "Historical photograph", label: "Thylacine at Hobart Zoo, 1933", meta: ["National Archives of Australia", "Series A1200, L35618", "Photographed 1933", "Public domain in Australia (PD-Australia)"], url: COMMONS_1933, image: { src: hobart1933.url, alt: "Archival photograph of a thylacine at Hobart Zoo, taken in 1933", credit: "National Archives of Australia, A1200, L35618 · Public domain (Australia)", fit: "contain", caption: "Archival photograph taken in 1933. Historical context for the 1936 event." } },
    source: { label: "NFSA · Colourised footage article", url: NFSA_COLOUR },
    detail: "In Australia, National Threatened Species Day is commemorated on 7 September, the date of the thylacine's death.",
  },
];
