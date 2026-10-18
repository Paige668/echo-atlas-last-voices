import fig19 from "@/assets/usfws-figure19.jpg.asset.json";
import usgsForest from "@/assets/usgs-alakai-cloud-forest.jpg.asset.json";
// Kauaʻi ʻōʻō Discover timeline (Build 05B). Copy and sources from the Build 05B brief.
// Embeds use only official Cornell embed HTML supplied by the project owner; record cards
// present verified text from the cited official source, never an imitation scan.
export type TimelineEvent = {
  year: string;
  kind: string;
  title: string;
  description: string;
  media: { type: "Habitat photograph" | "Historical photograph" | "Sound recording" | "Scientific record" | "Historical film" | "Official document"; label: string; meta: string[]; url: string; note?: string; embed?: { src: string; width: number; height: number; native?: boolean; title?: string; caption?: string; link?: { label: string; url: string } }; record?: { kicker: string; heading: string; lines: string[]; source: string; url: string }; image?: { src: string; alt: string; credit: string; fit?: "cover" | "contain"; caption?: string; link?: { label: string; url: string } } };
  /** Small secondary label shown under the year on the right card. */
  label?: string;
  source: { label: string; url: string };
  detail?: string;
};

const FR_2023 = "https://www.govinfo.gov/content/pkg/FR-2023-10-17/html/2023-22377.htm";

export const KAUAI_TIMELINE: TimelineEvent[] = [
  {
    year: "1967", kind: "Listed as Endangered", title: "A Species in Danger",
    description: "Once found in the forests of Kauaʻi, this bird was listed as endangered in 1967. The photograph shows the Alakaʻi forest, where the species was later recorded.",
    label: "Contemporary habitat photograph · USGS",
    media: { type: "Habitat photograph", label: "Alakaʻi cloud forest, Kauaʻi · USGS", meta: ["Contemporary habitat photograph", "Not taken in 1967", "Photo taken by USGS staff · Public Domain"], url: "https://www.usgs.gov/media/images/alakaicloudforest2kauaijpg", image: { src: usgsForest.url, alt: "Misty clouds over forest in the Alakaʻi Wilderness Preserve, Kauaʻi", credit: "USGS · Public Domain" } },
    source: { label: "USFWS 2023 final rule", url: FR_2023 },
  },
  {
    year: "1975", kind: "An Encounter Documented", title: "A Bird Still Among Us",
    description: "In June 1975, photographs and field recordings documented Kauaʻi ʻōʻō birds in the forests of Kauaʻi.",
    media: { type: "Historical photograph", label: "Kauaʻi ʻōʻō · ML610609416", meta: ["C. Fred Zeillemaker", "June 6, 1975", "Cornell Lab of Ornithology | Macaulay Library"], url: "https://macaulaylibrary.org/asset/610609416", note: "Related recording: ML6049", embed: { src: "https://macaulaylibrary.org/asset/610609416/embed", width: 470, height: 552 } /* narrower viewport than the official 640: Cornell letterboxes the photo less, so the pale side margins nearly disappear without cropping */ },
    source: { label: "Macaulay Library · ML610609416", url: "https://macaulaylibrary.org/asset/610609416" },
    detail: "A related song recording from the same date is archived as ML6049 (macaulaylibrary.org/asset/6049).",
  },
  {
    year: "1986", kind: "A Song Recorded", title: "A Voice from Alakaʻi",
    description: "In May 1986, Jim Jacobi recorded the song of a Kauaʻi ʻōʻō in Alakaʻi Swamp.",
    media: { type: "Sound recording", label: "Song · ML228099", meta: ["Jim Jacobi", "May 1986", "Alakaʻi Swamp, Kauaʻi"], url: "https://macaulaylibrary.org/asset/228099", embed: { src: "https://macaulaylibrary.org/asset/228099/embed", width: 900, height: 510 } },
    source: { label: "Macaulay Library · ML228099", url: "https://macaulaylibrary.org/asset/228099" },
    detail: "Archive metadata notes “Playback used”. It is not documented as the species' last song.",
  },
  {
    year: "1987", kind: "The Last Credible Record", title: "The Last Credible Record",
    description: "On April 28, 1987, a biologist received a vocal response after playing a recorded call. The map shows historical forest bird records on Kauaʻi, not the location of that specific encounter.",
    media: { type: "Scientific record", label: "Figure 19 · Kauaʻi ʻakialoa, Kauaʻi nukupuʻu, Kauaʻi ʻōʻō & kāmaʻo distribution", meta: ["Draft Revised Recovery Plan for Hawaiian Forest Birds, U.S. Fish and Wildlife Service, August 2003, p. 136", "Map sources: Hawaiʻi Forest Bird Interagency Database Project; Hawaiʻi Natural Heritage Program", "General multi-species historical distribution map · it does not document the April 28, 1987 event", "No photograph, film or sound of the 1987 event is presented"], url: "https://www.govinfo.gov/content/pkg/GOVPUB-I49-PURL-LPS39648/pdf/GOVPUB-I49-PURL-LPS39648.pdf", image: { src: fig19.url, alt: "Figure 19 from the 2003 USFWS recovery plan: contour map of Kauaʻi's interior marking historical, Sincock (1968–1973) and recent (1981–1989) records of four forest bird species, including the Kauaʻi ʻōʻō", credit: "USFWS 2003 · Figure 19", fit: "contain" } },
    label: "Historical forest bird distribution · USFWS (2003)",
    source: { label: "USFWS 2023 final rule", url: FR_2023 },
    detail: "The last credible record is not the same as a confirmed date of extinction.",
  },
  {
    year: "2013", kind: "Footage Preserved", title: "Images Preserved in Time",
    description: "Historic 8 mm footage credited to John L. Sincock was digitized and cataloged in 2013. The clip shown is an excerpt from the complete archival film; the original filming date remains unknown.",
    media: { type: "Historical film", label: "Cornell archival excerpt · ML471766", meta: ["John L. Sincock", "Filming date unknown", "Digital archive: 2013"], url: "https://macaulaylibrary.org/asset/471766", embed: { src: "https://macaulaylibrary.org/asset/471766/embed", width: 640, height: 570 } /* official code says 510; content measures 570 at 640px wide. A 900px viewport (content 624 tall) enlarged the film by only ~3% and added pale side bars, so 640×570 is kept */ },
    source: { label: "Macaulay Library · ML471766", url: "https://macaulaylibrary.org/asset/471766" },
    detail: "This marks an archival preservation, not a sighting of a living bird in 2013. ML471766 is an excerpt from the complete archival film ML471756.",
  },
  {
    year: "2023", kind: "Extinction Formally Recognized", title: "Extinction Formally Recognized",
    description: "In 2023, the U.S. Fish and Wildlife Service formally removed the Kauaʻi ʻōʻō from the endangered species list due to extinction.",
    media: { type: "Official document", label: "Removal of 21 species from the endangered list", meta: ["U.S. Fish and Wildlife Service", "Published October 17, 2023", "Effective November 16, 2023"], url: "https://www.fws.gov/species-publication-action/removal-21-species-list-endangered-and-threatened-wildlife-1", record: { kicker: "Federal Register · Final rule", heading: "Removal of 21 Species From the List of Endangered and Threatened Wildlife", lines: ["U.S. Fish and Wildlife Service", "October 17, 2023"], source: "govinfo.gov · FR Doc. 2023-22377", url: FR_2023 } },
    source: { label: "USFWS publication", url: "https://www.fws.gov/species-publication-action/removal-21-species-list-endangered-and-threatened-wildlife-1" },
    detail: "The final rule was published on October 17, 2023, and took effect on November 16, 2023. 2023 is the year of formal delisting, not the year the species died out.",
  },
];
export const TIMELINE_DEFAULT = 1;
