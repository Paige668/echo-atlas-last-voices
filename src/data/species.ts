// Verified species data. Source: Echo Atlas research file 01_species-data/kauai-oo.md
// Only add species here once their research file is verified. No archival media
// with Pending/Rejected license status may be referenced as embedded media.
import ledger from "@/assets/usnm-ledger.jpg.asset.json";
import ledgerDetail from "@/assets/usnm-ledger-detail.jpg.asset.json";

export type SourceRef = { label: string; url: string };

/** Future story sections: A Life → A Connection → An Echo. Left empty until verified content is ready. */
export type StorySectionId = "life" | "connection" | "echo";
export type StorySection = {
  id: StorySectionId;
  title: string;
  /** Verified paragraphs. */
  body: string[];
  /** Indexes into species.sources that support this section. */
  sourceIdx: number[];
};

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
  habitat: string;
  sources: SourceRef[];
  sections: StorySection[];
  archive?: ArchiveExhibit;
};

/** Hosted image — only for assets marked Approved in the License Registry. */
export type ArchiveImage = { src: string; alt: string; width: number; height: number };

export type ArchiveExhibit = {
  /** Approved, hosted archival object (License Registry: Approved). */
  featured: {
    registryId: string;
    label: string;
    title: string;
    caption: string;
    image: ArchiveImage;
    detail?: ArchiveImage & { caption: string };
    facts: { term: string; value: string }[];
    credit: string;
    license: string;
    licenseUrl: string;
    recordUrl: string;
  };
  /** Records listed for depth. Pending items are external references only — never embedded. */
  records: {
    registryId: string;
    kind: "Museum specimen" | "Historical audio record" | "Historical film record";
    title: string;
    meta: string;
    rights: "Approved" | "Rights review pending";
    url: string;
  }[];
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
    habitat:
      "Endemic to Kauaʻi. Its last documented habitat was dense montane ʻōhiʻa forest in the Alakaʻi region.",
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
      {
        id: "life",
        title: "A Life",
        body: [
          "On Kauaʻi, an island in Hawaiʻi, the Kauaʻi ʻōʻō was an endemic forest bird. It measured approximately 19.5 centimeters and lived among the island's native forests.",
          "Its last documented habitat was dense ʻōhiʻa forest in the Alakaʻi region. These forests held a species found nowhere else, one whose presence is now known through scientific records and archives.",
        ],
        sourceIdx: [0, 1],
      },
      {
        id: "connection",
        title: "A Connection",
        body: [
          "In 1967, U.S. authorities listed the Kauaʻi ʻōʻō as endangered. The population was estimated at roughly 36 individuals at the time. Researchers continued surveying its habitat and documenting signs of its presence.",
          "The U.S. Fish and Wildlife Service identifies habitat loss, avian disease, introduced mammals, and the risks of a small population among the threats it faced. The records preserve both the species' decline and efforts to study it.",
        ],
        sourceIdx: [0],
      },
      {
        id: "echo",
        title: "An Echo",
        body: [
          "On 28 April 1987, a field biologist reported a vocal response after playing a recorded call near Halepaʻakai Stream. U.S. authorities describe this as the last plausible record, not the bird's final song. Later surveys found no further detections.",
          "In 2023, the species was removed from the U.S. endangered species list because it was extinct. The records remain; the living species does not.",
        ],
        sourceIdx: [0],
      },
    ],
  },
];
