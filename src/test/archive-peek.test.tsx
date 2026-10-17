import { describe, expect, it } from "vitest";
import { READER_RECORDS } from "@/components/atlas/ArchiveReader";
import { SPECIES } from "@/data/species";
import { ARCHIVE_TRACES } from "@/data/archiveTraces";

describe("View on Globe targets", () => {
  it("every one of the 15 records maps to its own marker anchor", () => {
    const markers = [...SPECIES, ...ARCHIVE_TRACES];
    expect(READER_RECORDS).toHaveLength(15);
    READER_RECORDS.forEach((r, i) => {
      expect(r.id).toBe(markers[i]?.id);
      expect(r.anchor).toEqual(markers[i]?.anchor);
    });
  });
});
