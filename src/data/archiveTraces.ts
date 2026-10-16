// Stage 6B · lightweight extinct-species markers ("archive traces").
// Text only: no photos, no encounter. Wording and approximate anchors supplied in the Stage 6B brief.
// Images: Wikimedia Commons; public domain unless a credit is given (credit required by licence).
import i_chinese_paddlefish from "@/assets/trace-chinese-paddlefish.jpg.asset.json";
import i_schomburgks_deer from "@/assets/trace-schomburgks-deer.jpg.asset.json";
import i_stellers_sea_cow from "@/assets/trace-stellers-sea-cow.jpg.asset.json";
import i_great_auk from "@/assets/trace-great-auk.jpg.asset.json";
import i_aurochs from "@/assets/trace-aurochs.jpg.asset.json";
import i_dodo from "@/assets/trace-dodo.jpg.asset.json";
import i_quagga from "@/assets/trace-quagga.jpg.asset.json";
import i_bubal_hartebeest from "@/assets/trace-bubal-hartebeest.jpg.asset.json";
import i_passenger_pigeon from "@/assets/trace-passenger-pigeon.jpg.asset.json";
import i_caribbean_monk_seal from "@/assets/trace-caribbean-monk-seal.jpg.asset.json";
import i_falkland_islands_wolf from "@/assets/trace-falkland-islands-wolf.jpg.asset.json";
import i_alagoas from "@/assets/trace-alagoas-foliage-gleaner.jpg.asset.json";

export type TraceImage = { src: string; kind: "Photograph" | "Museum specimen" | "Historical illustration"; caption: string; credit?: string; commons: string };

export type ArchiveTrace = {
  id: string;
  kind: "archive-record";
  commonName: string;
  scientificName: string;
  region: string;
  /** Historical status line with its own date language. */
  line: string;
  anchor: { lat: number; lng: number };
  /** Absent when no truthful reusable image was found: text-only card. */
  image?: TraceImage;
  /** External authentic photograph when no eligible inline image is verified. */
  photographSource?: { url: string; credit: string; date: string };
};

const t = (id: string, commonName: string, scientificName: string, region: string, line: string, lat: number, lng: number): ArchiveTrace =>
  ({ id, kind: "archive-record", commonName, scientificName, region, line, anchor: { lat, lng } });

export const ARCHIVE_TRACES: ArchiveTrace[] = [
  t("chinese-paddlefish", "Chinese paddlefish", "Psephurus gladius", "Yangtze River, China", "Last confirmed record: 2003", 30.8, 112.9),
  t("schomburgks-deer", "Schomburgk's deer", "Rucervus schomburgki", "Central Thailand", "Last captive individual died: 1938", 14.5, 100.5),
  t("stellers-sea-cow", "Steller's sea cow", "Hydrodamalis gigas", "Commander Islands, Russia", "Extinct by: 1768", 55.0, 166.3),
  t("great-auk", "Great auk", "Pinguinus impennis", "North Atlantic, Iceland", "Last documented breeding pair killed: 1844", 63.7, -23.2),
  t("aurochs", "Aurochs", "Bos primigenius", "Jaktorów, Poland", "Last known individual died: 1627", 52.1, 20.6),
  t("dodo", "Dodo", "Raphus cucullatus", "Mauritius", "Last reliable sighting: 1662", -20.2, 57.5),
  t("quagga", "Quagga", "Equus quagga quagga", "Karoo, South Africa", "Last known individual died: 1883", -32.2, 22.5),
  t("bubal-hartebeest", "Bubal hartebeest", "Alcelaphus buselaphus buselaphus", "Northern Algeria", "Extinct by the 1920s", 35.3, 3.2),
  t("passenger-pigeon", "Passenger pigeon", "Ectopistes migratorius", "Eastern United States", "Last known individual died: 1914", 39.9, -83.0),
  t("caribbean-monk-seal", "Caribbean monk seal", "Neomonachus tropicalis", "Caribbean Sea", "Last confirmed sighting: 1952", 15.8, -79.9),
  t("falkland-islands-wolf", "Falkland Islands wolf", "Dusicyon australis", "West Falkland", "Last known individual killed: 1876", -51.8, -60.0),
  t("alagoas-foliage-gleaner", "Alagoas foliage-gleaner", "Philydor novaesi", "Northeastern Brazil", "Last confirmed record: 2011", -9.2, -35.9),
];

const IMAGES: Record<string, TraceImage> = {
  "chinese-paddlefish": { src: i_chinese_paddlefish.url, kind: "Museum specimen", caption: "Specimen, Wuhan Institute of Hydrobiology", credit: "Photo: Alneth · CC BY-SA 4.0", commons: "https://commons.wikimedia.org/wiki/File:A_specimen_of_Psephurus_gladius,_Museum_of_Hydrobiological_Sciences,_Wuhan_Institute_of_Hydrobiology_(4).jpg" },
  "schomburgks-deer": { src: i_schomburgks_deer.url, kind: "Photograph", caption: "Berlin Zoo, 1911", commons: "https://commons.wikimedia.org/wiki/File:SchomburgksDeer-Berlin1911.jpg" },
  "stellers-sea-cow": { src: i_stellers_sea_cow.url, kind: "Museum specimen", caption: "Skeleton, Finnish Museum of Natural History", commons: "https://commons.wikimedia.org/wiki/File:Hydrodamalis_gigas_skeleton_-_Finnish_Museum_of_Natural_History_-_DSC04529.JPG" },
  "great-auk": { src: i_great_auk.url, kind: "Museum specimen", caption: "Mounted specimen, Kelvingrove, Glasgow", credit: "Photo: Mike Pennington · CC BY-SA 2.0", commons: "https://commons.wikimedia.org/wiki/File:Great_Auk_(Pinguinis_impennis)_specimen,_Kelvingrove,_Glasgow_-_geograph.org.uk_-_1108249.jpg" },
  "aurochs": { src: i_aurochs.url, kind: "Museum specimen", caption: "Skeleton, Copenhagen", credit: "Photo: Marcus Sümnick · CC BY-SA 2.0", commons: "https://commons.wikimedia.org/wiki/File:Copenhagen_Aurochse.jpg" },
  "dodo": { src: i_dodo.url, kind: "Historical illustration", caption: "Painting by Jan Savery, 1651", commons: "https://commons.wikimedia.org/wiki/File:Jan_Savery_Dodo.jpg" },
  "quagga": { src: i_quagga.url, kind: "Photograph", caption: "London Zoo, c. 1870", commons: "https://commons.wikimedia.org/wiki/File:Quagga_photo.jpg" },
  "bubal-hartebeest": { src: i_bubal_hartebeest.url, kind: "Photograph", caption: "London Zoo, 1895", commons: "https://commons.wikimedia.org/wiki/File:Bubalhartebeest-londonzoo.jpg" },
  "passenger-pigeon": { src: i_passenger_pigeon.url, kind: "Photograph", caption: "Martha, Cincinnati Zoo, before 1914", commons: "https://commons.wikimedia.org/wiki/File:Last_Known_Living_Passenger_Pigeon_(Martha).jpg" },
  "caribbean-monk-seal": { src: i_caribbean_monk_seal.url, kind: "Photograph", caption: "New York Aquarium, c. 1910", commons: "https://commons.wikimedia.org/wiki/File:Cms-newyorkzoologicalsociety1910.jpg" },
  "falkland-islands-wolf": { src: i_falkland_islands_wolf.url, kind: "Museum specimen", caption: "Specimen, Otago Museum", credit: "Photo: Kane Fleury · CC BY 4.0", commons: "https://commons.wikimedia.org/wiki/File:Falkland_Island_wolf,_Dusicyon_australis_OMNZVT2369_!1pub_(cropped).jpg" },
  // Rights holder's own CC BY-NC 4.0 licence on iNaturalist obs. 176078888 (same 2009 photo as Cornell ML599346921). Non-commercial use only.
  "alagoas-foliage-gleaner": { src: i_alagoas.url, kind: "Photograph", caption: "Frei Caneca Reserve, Pernambuco, 2009", credit: "Photo: Lars Petersson · CC BY-NC 4.0", commons: "https://www.inaturalist.org/photos/306079526" },
};
for (const tr of ARCHIVE_TRACES) { const im = IMAGES[tr.id]; if (im) tr.image = im; }
