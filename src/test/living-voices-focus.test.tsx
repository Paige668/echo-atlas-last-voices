import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AtlasHome } from "@/components/atlas/AtlasHome";
import { OPENING_SEEN_KEY } from "@/lib/opening-state";

afterEach(() => { cleanup(); localStorage.clear(); });

function openLivingVoices() {
  fireEvent.click(screen.getByRole("button", { name: "The Last Voices" }));
  // The closed chapter menu is inert and hidden from role queries; select the
  // activating item directly and focus it as a real pointer/keyboard click would.
  const item = document.querySelector<HTMLElement>(".ea-chapter-item");
  expect(item).not.toBeNull();
  item!.focus();
  fireEvent.click(item!);
}

describe("Living Voices keyboard focus restoration", () => {
  it("moves focus to the Return button on open and back to the landing CTA on close", () => {
    localStorage.setItem(OPENING_SEEN_KEY, "true");
    render(<AtlasHome />);
    openLivingVoices();
    const dialog = screen.getByRole("dialog", { name: /Living Voices/ });
    expect(screen.getByRole("button", { name: "Return to The Last Voices" })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Return to The Last Voices" }));
    expect(dialog).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Begin Exploring" })).toHaveFocus();
  });
  it("Escape restores focus to the landing CTA without touching Coming Next content", () => {
    localStorage.setItem(OPENING_SEEN_KEY, "true");
    render(<AtlasHome />);
    openLivingVoices();
    expect(screen.getByText("The voices we can still protect.")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: /Living Voices/ })).toBeNull();
    expect(screen.getByRole("button", { name: "Begin Exploring" })).toHaveFocus();
  });
  it("falls back to the chapter trigger when exploring and the landing CTA is absent", () => {
    localStorage.setItem(OPENING_SEEN_KEY, "true");
    render(<AtlasHome />);
    fireEvent.click(screen.getByRole("button", { name: "Begin Exploring" }));
    openLivingVoices();
    fireEvent.click(screen.getByRole("button", { name: "Return to The Last Voices" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "The Last Voices" })).toHaveFocus();
  });
});
