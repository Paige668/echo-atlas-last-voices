import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { SpeciesEncounter } from "@/components/atlas/SpeciesEncounter";
import { SPECIES } from "@/data/species";
import { KAUAI_TIMELINE } from "@/data/kauaiTimeline";

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("does not reproduce the unverified film and directs visitors to Cornell's requested excerpt", () => {
  const species = SPECIES.find(s => s.id === "kauai-oo");
  if (!species) throw new Error("Missing Kauaʻi ʻōʻō");
  const { container } = render(<SpeciesEncounter species={species} onClose={vi.fn()} />);
  expect(container.querySelector("iframe, video")).toBeNull();
  const image = container.querySelector<HTMLImageElement>("img.ea-player");
  expect(image?.getAttribute("src")).toBe(species.thumbnail.src);
  const link = container.querySelector<HTMLAnchorElement>(".ea-film-link a");
  expect(link?.href).toBe("https://macaulaylibrary.org/asset/471766");
  expect(link?.target).toBe("_blank");
  fireEvent.click(screen.getByRole("button", { name: "Sources & credits" }));
  const links = Array.from(container.querySelectorAll<HTMLAnchorElement>("a"));
  expect(links.some(a => a.href === "https://macaulaylibrary.org/asset/471756")).toBe(true);
  expect(links.some(a => a.href.includes("x2KH5AoyeBc"))).toBe(false);
});

it("describes ML471766 as an excerpt of the complete film on the 2013 timeline record", () => {
  const film = KAUAI_TIMELINE.find(e => e.year === "2013");
  if (!film) throw new Error("Missing 2013 timeline record");
  expect(film.media.label).toBe("Cornell archival excerpt · ML471766");
  expect(film.media.label.toLowerCase()).toContain("excerpt");
  expect(film.description).toContain("an excerpt from the complete archival film");
  expect(film.detail ?? "").toContain("ML471766 is an excerpt from the complete archival film ML471756");
  // The verified Cornell identifiers and source links stay in place.
  expect(film.media.url).toBe("https://macaulaylibrary.org/asset/471766");
  expect(film.source.url).toBe("https://macaulaylibrary.org/asset/471766");
  expect(film.source.label).toBe("Macaulay Library · ML471766");
});

it("uses excerpt wording in the exhibit caption and never calls ML471766 the original film", () => {
  const species = SPECIES.find(s => s.id === "kauai-oo");
  if (!species) throw new Error("Missing Kauaʻi ʻōʻō");
  const { container } = render(<SpeciesEncounter species={species} onClose={vi.fn()} />);
  const link = container.querySelector<HTMLAnchorElement>(".ea-film-link a");
  expect(link?.textContent?.replace(/\s+/g, " ").trim()).toBe(
    "View Cornell archival excerpt · ML471766 (opens in a new tab)",
  );
  fireEvent.click(screen.getByRole("button", { name: "Sources & credits" }));
  expect(container.textContent).toContain("Film excerpt ML471766, from complete archival film ML471756");
  expect(container.textContent).not.toContain("Original archival film");
});
