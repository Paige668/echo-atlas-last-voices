// Stage 6B · lightweight extinct-species markers ("archive traces").
// Text only: no photos, no encounter. Wording and approximate anchors supplied in the Stage 6B brief.
export type ArchiveTrace = {
  id: string;
  kind: "archive-record";
  commonName: string;
  scientificName: string;
  region: string;
  /** Historical status line with its own date language. */
  line: string;
  anchor: { lat: number; lng: number };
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
