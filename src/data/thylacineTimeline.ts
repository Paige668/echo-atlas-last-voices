import hobart1928 from "@/assets/thylacine-hobart-1928.jpg.asset.json";
import natZoo1904 from "@/assets/thylacines-national-zoo-1904.jpg.asset.json";
import beaumaris1936 from "@/assets/thylacine-beaumaris-1936.jpg.asset.json";
const COMMONS_1936 = "https://commons.wikimedia.org/wiki/File:Thylacine_at_Beaumaris_Zoo,_1936_(NS4371-1-1063).jpg";

// Exhibit photo: visually distinct from the 1928 and 1936 Discover photographs (two animals, stone enclosure).
export const THYLACINE_EXHIBIT_PHOTO = {
  src: natZoo1904.url,
  alt: "Historical photograph of a male and female thylacine in a stone enclosure at the National Zoo, Washington D.C.",
  title: "Thylacines, male and female, National Zoo, Washington D.C., 1904",
  credit: "E.J. Keller · Smithsonian Institution Archives, Acc. 14-167, Image No. NZP-0139 · Public domain",
  url: "https://commons.wikimedia.org/wiki/File:Thylacines_in_the_National_Zoo,_Washington_D.C.jpg",
};
import type { TimelineEvent } from "./kauaiTimeline";
// Thylacine Discover timeline (Stage 5A). Copy and sources from the Stage 5A brief.
// The 1935 event embeds the official NFSA Film Australia YouTube upload (1933 footage, clearly captioned) plus a link to the NFSA 1935 article.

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
    // Official NFSA Film Australia YouTube upload (embedding permitted per YouTube oEmbed). Footage is from 1933, not 1935.
    media: { type: "Historical film", label: "Tasmanian Tiger in Colour · NFSA Film Australia", meta: ["Original footage: David Fleay, December 1933, Beaumaris Zoo, Hobart", "Colourisation: Samuel François-Steininger / Composite Films, 2021", "Published by NFSA Film Australia (YouTube)"], url: "https://www.youtube.com/watch?v=6gt0X-27GXM", embed: { src: "https://www.youtube-nocookie.com/embed/6gt0X-27GXM", width: 640, height: 360, native: true, title: "Tasmanian Tiger in Colour — NFSA Film Australia (footage 1933, colourised 2021)", caption: "Footage filmed in 1933, colourised in 2021. The last known surviving film footage was recorded in 1935. Film: David Fleay · Colour: Composite Films · NFSA", link: { label: "Watch the 1935 Footage", url: NFSA_FOOTAGE } } },
    source: { label: "NFSA · Last known footage of a thylacine", url: NFSA_FOOTAGE },
    detail: "This is the last known surviving film footage of a thylacine. It is not evidence that the species survived after 1935.",
  },
  {
    year: "1936", kind: "Protection Came Too Late", title: "Protection Came Too Late",
    description: "The last known captive thylacine died in Hobart on 7 September 1936, shortly after the species received legal protection.",
    label: "Historical record · extinction remembered",
    media: { type: "Historical photograph", label: "Thylacine at Beaumaris Zoo, 1936", meta: ["Ben Sheppard", "1936", "Tasmanian Archives NS4371-1-1063 / Wikimedia Commons", "Public domain"], url: COMMONS_1936, image: { src: beaumaris1936.url, alt: "Archival photograph of a thylacine standing beside a wire enclosure at Beaumaris Zoo, Hobart, 1936", credit: "Ben Sheppard · Tasmanian Archives NS4371-1-1063 · Public domain", fit: "contain", caption: "Archival photograph from 1936 at Beaumaris Zoo. It does not document the animal's death." } },
    source: { label: "NFSA · Colourised footage article", url: NFSA_COLOUR },
    detail: "In Australia, National Threatened Species Day is commemorated on 7 September, the date of the thylacine's death.",
  },
];
