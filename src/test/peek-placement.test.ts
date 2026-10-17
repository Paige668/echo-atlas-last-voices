import { describe, expect, it } from "vitest";
import { placeBackControl } from "@/lib/peek-placement";

/** jsdom-safe button stand-in recording the inline placement styles. */
function fakeButton(width: number, height: number) {
  return {
    offsetWidth: width,
    offsetHeight: height,
    style: {} as CSSStyleDeclaration & Record<string, string>,
  } as unknown as HTMLElement;
}

describe("Archive peek back-control placement", () => {
  it("sits below the card's left edge with a 14px gap", () => {
    const btn = fakeButton(200, 44);
    placeBackControl(btn, { left: 120, top: 200, bottom: 300 }, 1280, 800);
    expect(btn.style.left).toBe("120px");
    expect(btn.style.top).toBe("314px");
    expect(btn.style.bottom).toBe("auto");
  });

  it("never clips at the right viewport edge (8px margin)", () => {
    const btn = fakeButton(200, 44);
    placeBackControl(btn, { left: 1272, top: 200, bottom: 300 }, 1280, 800);
    expect(btn.style.left).toBe("1072px");
  });

  it("flips above the card when there is no room below", () => {
    const btn = fakeButton(200, 44);
    placeBackControl(btn, { left: 120, top: 770, bottom: 790 }, 1280, 800);
    expect(btn.style.top).toBe("712px");
  });

  it("never clips at the left edge or above the viewport", () => {
    const btn = fakeButton(200, 44);
    placeBackControl(btn, { left: 2, top: 10, bottom: 30 }, 1280, 800);
    expect(btn.style.left).toBe("8px");
    expect(btn.style.top).toBe("44px");
  });
});
