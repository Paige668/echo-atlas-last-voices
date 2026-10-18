import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { SpeciesEncounter } from "@/components/atlas/SpeciesEncounter";
import { SPECIES } from "@/data/species";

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