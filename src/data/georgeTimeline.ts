import ex2009 from "@/assets/lonesome-george-2009.jpg.asset.json";
import p2006 from "@/assets/lonesome-george-2006.jpg.asset.json";
import p2008 from "@/assets/lonesome-george-2008.jpg.asset.json";
import p2011 from "@/assets/lonesome-george-2011.jpg.asset.json";
import type { TimelineEvent } from "./kauaiTimeline";
// Lonesome George Discover timeline (Stage 5B). Copy and sources from the Stage 5B brief.
// Four distinct Wikimedia Commons photographs, all CC BY 2.0, resized (not cropped) for web.

const CDF = "https://www.darwinfoundation.org/en/news/all-news-stories/remembering-lonesome-george-lessons-from-a-vanishing-species/";
const GC = "https://www.galapagos.org/about_galapagos/lonesome-george/";
export const CC_BY_2 = "https://creativecommons.org/licenses/by/2.0/";

export const GEORGE_EXHIBIT_PHOTO = {
  src: ex2009.url,
  alt: "Photograph of Lonesome George, a giant tortoise, stretching his long neck among dry vegetation",
  credit: "Peter Wilton · 6 December 2009 · CC BY 2.0 · resized",
  url: "https://commons.wikimedia.org/wiki/File:Lonesome_George_(2009).jpg",
};

const ITIS_VALID = "https://www.itis.gov/servlet/SingleRpt/SingleRpt?search_topic=TSN&search_value=1233366";
const ITIS_ORIG = "https://www.itis.gov/servlet/SingleRpt/SingleRpt?search_topic=TSN&search_value=1233217";

export const GEORGE_TIMELINE: TimelineEvent[] = [
  {
    year: "1877", kind: "Scientific record", title: "A Species Described",
    description: "In 1877, Albert Günther formally described the Pinta Island tortoise in the scientific record. This early taxonomic description predates the rediscovery of Lonesome George as an individual, and marks the species' place in documented natural history.",
    label: "Taxonomic record · ITIS",
    media: { type: "Scientific record", label: "Testudo abingdonii Günther, 1877 · ITIS", meta: ["Integrated Taxonomic Information System", "Original combination: Testudo abingdonii Günther, 1877", "Current valid name: Chelonoidis niger abingdonii"], url: ITIS_ORIG, record: { kicker: "Taxonomic record · Original description", heading: "Testudo abingdonii Günther, 1877", lines: ["Pinta Island tortoise", "Current valid name: Chelonoidis niger abingdonii"], source: "ITIS · TSN 1233217", url: ITIS_ORIG } },
    source: { label: "ITIS · Chelonoidis niger abingdonii (valid)", url: ITIS_VALID },
    detail: "Current valid name: Chelonoidis niger abingdonii. Original combination: Testudo abingdonii Günther, 1877 (ITIS TSN 1233217). The card above is a text record, not a scan of the 1877 publication.",
  },
  {
    year: "1971", kind: "Rediscovered", title: "Found on Pinta",
    description: "In 1971, researchers encountered a giant tortoise on Pinta Island, where its kind was believed to have disappeared. The animal later known as Lonesome George became the last known pure representative of the Pinta Island tortoise.",
    label: "Retrospective portrait · photographed 2006",
    media: { type: "Historical photograph", label: "Lonesome George in profile", meta: ["Mike Weston", "10 December 2006", "Wikimedia Commons · CC BY 2.0"], url: "https://commons.wikimedia.org/wiki/File:Lonesome_George_in_profile.png", image: { src: p2006.url, alt: "Lonesome George in profile, neck raised, resting on volcanic ground", credit: "Mike Weston · 2006 · CC BY 2.0", fit: "contain" } },
    source: { label: "Charles Darwin Foundation", url: CDF },
    detail: "Photo: Mike Weston, 10 December 2006 — a retrospective portrait, not a photograph of the 1971 discovery on Pinta. George was transferred to the breeding programme on Santa Cruz Island in 1972.",
  },
  {
    year: "2008", kind: "A Fragile Hope", title: "Thirteen Eggs, No Hatchlings",
    description: "In 2008, a breeding attempt brought renewed hope. Thirteen eggs were collected and incubated, but none proved viable. The attempt did not produce surviving offspring.",
    label: "Portrait · May 2008",
    media: { type: "Historical photograph", label: "Lonesome George – the last of his race", meta: ["ollie harridge", "18 May 2008", "Wikimedia Commons · CC BY 2.0"], url: "https://commons.wikimedia.org/wiki/File:Lonesome_george_-_the_last_of_his_race_(2512516080).jpg", image: { src: p2008.url, alt: "Lonesome George walking across grey lava rocks", credit: "ollie harridge · 2008 · CC BY 2.0", fit: "contain" } },
    source: { label: "Charles Darwin Foundation", url: CDF },
    detail: "Photo: ollie harridge, 18 May 2008 — a portrait of George from that year. It does not show the breeding attempt, the eggs or their incubation.",
  },
  {
    year: "2012", kind: "The Last Known One", title: "The Last Known One",
    description: "On 24 June 2012, Lonesome George was found dead at the breeding centre on Santa Cruz Island. His death marked the loss of the last known pure Pinta Island tortoise and strengthened his legacy as a symbol of conservation.",
    label: "Retrospective portrait · photographed 2011",
    media: { type: "Historical photograph", label: "Lonesome George at the Charles Darwin Research Station, August 2011", meta: ["claumoho", "23 August 2011", "Wikimedia Commons · CC BY 2.0"], url: "https://commons.wikimedia.org/wiki/File:Lonesome_George_at_the_Charles_Darwin_Research_Station,_Santa_Cruz_Island,_August_2011_(6122412329).jpg", image: { src: p2011.url, alt: "Lonesome George resting beside a pool at the Charles Darwin Research Station, head lowered", credit: "claumoho · 2011 · CC BY 2.0", fit: "contain" } },
    source: { label: "Galápagos Conservancy", url: GC },
    detail: "Photo: claumoho, 23 August 2011 — taken while he was alive, not on the day of his death. Hybrid tortoises carrying Pinta ancestry have since been identified elsewhere in the Galápagos.",
  },
];
