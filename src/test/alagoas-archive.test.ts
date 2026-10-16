import { describe, expect, it } from "vitest";
import { ARCHIVE_TRACES } from "@/data/archiveTraces";

describe("Alagoas foliage-gleaner archive photograph", () => {
  const alagoas = ARCHIVE_TRACES.find((t) => t.id === "alagoas-foliage-gleaner");
  it("shows the rights holder's CC BY-NC photograph with credit", () => {
    expect(alagoas?.image?.kind).toBe("Photograph");
    expect(alagoas?.image?.credit).toBe("Photo: Lars Petersson · CC BY-NC 4.0");
  });
  it("keeps the 2011 historical line", () => {
    expect(alagoas?.line).toBe("Last confirmed record: 2011");
  });
});
