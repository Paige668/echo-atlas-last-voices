// Verified species data. Source: Echo Atlas research file 01_species-data/kauai-oo.md
// Only add species here once their research file is verified. No archival media
// with Pending/Rejected license status may be referenced as embedded media.
import ledger from "@/assets/usnm-ledger.jpg.asset.json";
import ledgerDetail from "@/assets/usnm-ledger-detail.jpg.asset.json";
import kauaiPhoto from "@/assets/kauai-oo-usfws.jpg.asset.json";
import thylacinePhoto from "@/assets/thylacine-beaumaris-1936.jpg.asset.json";
import georgePhoto from "@/assets/lonesome-george-2006.jpg.asset.json";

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
  /** Compact globe-marker preview (region label + one short line). */
  preview: { region: string; line: string };
  /** Circular Featured Stories thumbnail — approved, hosted archival image. */
  thumbnail: { src: string; alt: string };
  statusNote: string;
  classification: string[];
  classificationNote: string;
  intro: string;
  habitat: string;
  /** Short encounter-card summary (40–55 words), verified facts only. */
  encounterIntro: string;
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
    preview: { region: "Kauaʻi, Hawaiʻi", line: "A voice preserved in time." },
    thumbnail: { src: kauaiPhoto.url, alt: "Kauaʻi ʻōʻō, archival photograph" },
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
    encounterIntro:
      "Found only on Kauaʻi, an island in Hawaiʻi, this forest bird lived among the island's native forests; its last documented habitat was dense montane ʻōhiʻa forest in the Alakaʻi. People left historical film and sound recordings of it. The species is now extinct, removed from the U.S. endangered species list in 2023.",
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
    archive: {
      featured: {
        registryId: "kauai-specimen-01",
        label: "Historical specimen catalogue record · not a photograph of the bird",
        title: "Smithsonian catalogue ledger, USNM 116776–116800",
        caption:
          "The image attached to the Smithsonian's record for this specimen is a handwritten catalogue page rather than a photograph of the bird. Its final rows enter Moho braccatus from Kauaʻi, with the Hawaiian name “Oo” noted in the remarks.",
        image: { src: ledger.url, alt: "Handwritten Smithsonian bird catalogue ledger, two facing pages listing Kauaʻi bird specimens", width: 1600, height: 1287 },
        detail: {
          src: ledgerDetail.url,
          alt: "Close-up of ledger rows reading “Moho braccata” with male, female and juvenile entries",
          width: 1520,
          height: 474,
          caption: "Detail: the Moho braccatus entries.",
        },
        facts: [
          { term: "Catalogue no.", value: "USNM 116800" },
          { term: "Preparation", value: "Skin: whole · male, juvenile" },
          { term: "Collector", value: "V. Knudsen" },
          { term: "Collected", value: "1800s (exact date not recorded)" },
          { term: "Place", value: "Kauai Island, Main Hawaiian Islands" },
        ],
        credit: "Smithsonian National Museum of Natural History, Division of Birds. Source: Smithsonian Institution (record nmnhvz_11799616).",
        license: "CC0 / public domain",
        licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
        recordUrl: "https://www.si.edu/object/moho-braccatus%3Anmnhvz_11799616",
      },
      records: [
        { registryId: "kauai-specimen-01", kind: "Museum specimen", title: "USNM 116800 · study skin", meta: "Smithsonian NMNH · collected by V. Knudsen", rights: "Approved", url: "https://www.si.edu/object/moho-braccatus%3Anmnhvz_11799616" },
        { registryId: "kauai-audio-ml6049", kind: "Historical audio record", title: "Song · ML6049", meta: "C. Fred Zeillemaker · 6 June 1975 · Alakaʻi Swamp", rights: "Rights review pending", url: "https://macaulaylibrary.org/asset/6049" },
        { registryId: "kauai-audio-ml228099", kind: "Historical audio record", title: "Song · ML228099", meta: "Jim Jacobi · May 1986 · Alakaʻi Swamp · playback used", rights: "Rights review pending", url: "https://macaulaylibrary.org/asset/228099" },
        { registryId: "kauai-video-ml471756", kind: "Historical film record", title: "8mm film · ML471756", meta: "John L. Sincock · filming date unknown · Kauaʻi", rights: "Rights review pending", url: "https://macaulaylibrary.org/asset/471756" },
      ],
    },
  },
  {
    id: "thylacine",
    commonName: "Thylacine",
    scientificName: "Thylacinus cynocephalus",
    authority: "Temminck, 1824",
    location: "Tasmania, Australia",
    preview: { region: "Tasmania, Australia", line: "Its image survives in rare historical film." },
    thumbnail: { src: thylacinePhoto.url, alt: "Thylacine, archival photograph" },
    anchor: {
      lat: -42.8821,
      lng: 147.3272,
      note: "Marker placed at Hobart, Tasmania, as an archival anchor connected to the last known captive thylacine footage and photographs.",
    },
    status: "Extinct",
    statusNote:
      "The thylacine is widely recognized as extinct; the last known captive individual died in Hobart in 1936.",
    classification: ["Mammalia", "Dasyuromorphia", "Thylacinidae", "Thylacinus"],
    classificationNote:
      "The thylacine was a carnivorous marsupial endemic to Tasmania, mainland Australia, and New Guinea in earlier times.",
    intro:
      "A carnivorous marsupial, also known as the Tasmanian tiger. It is now extinct and is remembered through historical photographs and film.",
    habitat: "Historically found in Tasmania; the final captive records are associated with Hobart.",
    encounterIntro:
      "The thylacine, also known as the Tasmanian tiger, was a carnivorous marsupial last known from Tasmania. Photographs taken at Hobart Zoo and film from 1935 preserve its appearance. The last known captive thylacine died in Hobart on 7 September 1936. The species is now recognized as extinct.",
    sources: [
      { label: "NFSA · Colourised footage of the last Tasmanian tiger", url: "https://www.nfsa.gov.au/stories/articles/colourised-footage-last-tasmanian-tiger" },
      { label: "NFSA · The last known footage of a thylacine", url: "https://www.nfsa.gov.au/stories/articles/tasmanian-tiger-last-known-footage-thylacine" },
      { label: "Australian Museum · Thylacine", url: "https://australian.museum/learn/animals/mammals/thylacine/" },
    ],
    sections: [],
  },
  {
    id: "lonesome-george",
    commonName: "Lonesome George",
    scientificName: "Chelonoidis niger abingdonii",
    authority: "Günther, 1877",
    location: "Pinta Island, Galápagos, Ecuador",
    preview: { region: "Pinta Island, Galápagos", line: "The last known pure Pinta tortoise." },
    thumbnail: { src: georgePhoto.url, alt: "Lonesome George, archival photograph" },
    anchor: {
      lat: 0.5858,
      lng: -90.7553,
      note: "Approximate island-level geographic anchor for George's native Pinta Island, not his exact discovery location.",
    },
    status: "Extinct",
    statusNote:
      "Lonesome George, the last known pure Pinta Island tortoise, died on 24 June 2012. Other Galápagos giant tortoise lineages survive, and hybrid tortoises carrying Pinta ancestry have been identified.",
    classification: ["Reptilia", "Testudines", "Testudinidae", "Chelonoidis"],
    classificationNote:
      "ITIS recognizes Chelonoidis niger abingdonii as the current valid combination and Chelonoidis abingdonii as an older combination; authoritative sources treat the taxon at species or subspecies rank.",
    intro:
      "A giant tortoise from Pinta Island, Galápagos — the last known pure Pinta Island tortoise. Rediscovered in 1971, he lived in a conservation breeding centre on Santa Cruz until his death in 2012.",
    habitat: "Native to Pinta Island, Galápagos; from 1972 he lived at the breeding centre on Santa Cruz Island.",
    encounterIntro:
      "Lonesome George was the last known pure Pinta Island giant tortoise. Rediscovered on his native island in 1971, he was moved to a conservation breeding centre on Santa Cruz. Despite decades of care and breeding attempts, no offspring survived. He died on 24 June 2012, leaving a lasting conservation legacy.",
    sources: [
      { label: "Charles Darwin Foundation · Remembering Lonesome George", url: "https://www.darwinfoundation.org/en/news/all-news-stories/remembering-lonesome-george-lessons-from-a-vanishing-species/" },
      { label: "Galápagos Conservancy · Lonesome George", url: "https://www.galapagos.org/about_galapagos/lonesome-george/" },
      { label: "ITIS taxonomic report", url: "https://itis.gov/servlet/SingleRpt/SingleRpt?search_topic=TSN&search_value=1233366" },
    ],
    sections: [],
  },
];
