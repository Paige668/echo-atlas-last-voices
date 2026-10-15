// Verified species data. Source: Echo Atlas research file 01_species-data/kauai-oo.md
// Only add species here once their research file is verified. No archival media
// with Pending/Rejected license status may be referenced as embedded media.

export type SourceRef = { label: string; url: string };

/** Future story sections: A Life → A Connection → An Echo. Left empty until verified content is ready. */
export type StorySectionId = "life" | "connection" | "echo";
export type StorySection = { id: StorySectionId; title: string; body?: string };

export type Species = {
  id: string;
  commonName: string;
  scientificName: string;
  authority: string;
  location: string;
  /** Geographic anchor for the marker — not a precise last-sighting location. */
  anchor: { lat: number; lng: number; note: string };
  status: string;
  statusNote: string;
  classification: string[];
  classificationNote: string;
  intro: string;
  sources: SourceRef[];
  sections: StorySection[];
};

export const SPECIES: Species[] = [
  {
    id: "kauai-oo",
    commonName: "Kauaʻi ʻōʻō",
    scientificName: "Moho braccatus",
    authority: "Cassin, 1855",
    location: "Kauaʻi, Hawaiʻi",
    anchor: {
      lat: 22.0770501,
      lng: -159.5468903,
      note: "Marker placed at the Alakaʻi Swamp recording locality — an archival and habitat anchor, not the species' complete historical range.",
    },
    status: "Extinct",
    statusNote:
      "Removed from the U.S. endangered species list due to extinction in a final rule published in 2023.",
    classification: ["Aves", "Passeriformes", "Mohoidae", "Moho"],
    classificationNote:
      "ITIS and the American Ornithological Society place it in Mohoidae; some older museum records retain Meliphagidae.",
    intro:
      "A forest bird of roughly 19.5 cm, found only on Kauaʻi. Its final records came from dense montane ʻōhiʻa forest in the Alakaʻi. The last plausible scientific record was a vocal response at Halepaʻakai Stream on 28 April 1987; repeated later surveys found none.",
    sources: [
      {
        label: "USFWS 2023 final extinction delisting rule",
        url: "https://www.govinfo.gov/content/pkg/FR-2023-10-17/html/2023-22377.htm",
      },
      {
        label: "Hawaiʻi DLNR Division of Forestry and Wildlife",
        url: "https://dlnr.hawaii.gov/wildlife/birds/kauai-oo/",
      },
      {
        label: "ITIS taxonomic report",
        url: "https://www.itis.gov/servlet/SingleRpt/SingleRpt?search_topic=TSN&search_value=178820",
      },
    ],
    sections: [
      { id: "life", title: "A Life" },
      { id: "connection", title: "A Connection" },
      { id: "echo", title: "An Echo" },
    ],
  },
];
