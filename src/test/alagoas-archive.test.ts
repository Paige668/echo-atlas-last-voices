import { describe, expect, it } from "vitest";
import { ARCHIVE_TRACES } from "@/data/archiveTraces";

describe("Alagoas authentic photograph provenance", () => {
  it("links to the verified 2009 Cornell photograph rather than the 2011 video", () => {
    const alagoas = ARCHIVE_TRACES.find((trace) => trace.id === "alagoas-foliage-gleaner");
    expect(alagoas?.photographSource?.url).toBe("https://macaulaylibrary.org/asset/599346921");
    expect(alagoas?.photographSource?.date).toBe("5 January 2009");
  });

  it("does not inline an unlicensed Alagoas photograph", () => {
    const alagoas = ARCHIVE_TRACES.find((trace) => trace.id === "alagoas-foliage-gleaner");
    expect(alagoas).toBeDefined();
    expect(alagoas?.image).toBeUndefined();
  });
});