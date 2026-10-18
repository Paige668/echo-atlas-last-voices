import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { ArchiveReader, READER_RECORDS } from "@/components/atlas/ArchiveReader";
import { ARCHIVE_TRACES } from "@/data/archiveTraces";

function Harness({ onEnter = () => {}, onClose = () => {} }: { onEnter?: (s: unknown) => void; onClose?: () => void }) {
  const [i, setI] = useState(0);
  return <ArchiveReader index={i} onIndex={setI} onClose={onClose} onEnterStory={onEnter} />;
}

describe("Browse All 15 reader", () => {
  it("focuses Close and wraps both keyboard boundaries, including an open index", () => {
    const { container } = render(<Harness />);
    expect(screen.getByRole("button", { name: "Close archive reader" })).toHaveFocus();
    const assertWrap = () => {
      const controls = Array.from(container.querySelectorAll<HTMLElement>('button, a[href]')).filter(el => !el.matches(':disabled'));
      const first = controls[0], last = controls.at(-1);
      if (!first || !last) throw new Error("Missing reader controls");
      last.focus(); fireEvent.keyDown(last, { key: "Tab" }); expect(first).toHaveFocus();
      first.focus(); fireEvent.keyDown(first, { key: "Tab", shiftKey: true }); expect(last).toHaveFocus();
    };
    assertWrap();
    fireEvent.click(screen.getByRole("button", { name: /Archive · All 15 records/ }));
    assertWrap();
  });

  it("contains exactly 15 records, featured first", () => {
    expect(READER_RECORDS).toHaveLength(15);
    expect(READER_RECORDS.slice(0, 3).map((r) => r.id)).toEqual(["kauai-oo", "thylacine", "lonesome-george"]);
    expect(READER_RECORDS.filter((r) => r.species)).toHaveLength(3);
  });

  it("every record has an image credit or a credited external photograph", () => {
    for (const r of READER_RECORDS) expect(r.image?.credit || r.image?.source || r.photographSource).toBeTruthy();
  });

  it("preserves every lightweight record's key fact and evidence link", () => {
    for (const trace of ARCHIVE_TRACES) {
      const record = READER_RECORDS.find((r) => r.id === trace.id);
      expect(record?.line).toBe(trace.line);
      expect(record?.image?.source).toBe(trace.image?.commons);
      expect(record?.image?.credit).toBe(trace.image?.credit);
    }
  });

  it("shows no right-side Sources section and keeps credit/source beneath each image", () => {
    render(<Harness />);
    for (let index = 0; index < 15; index++) {
      expect(screen.queryByText("Sources")).toBeNull();
      expect(screen.queryByText(/View photograph/)).toBeNull();
      expect(screen.queryByText(/Image record/)).toBeNull();
      const caption = document.querySelector("figcaption.ea-reader-caption");
      expect(caption?.textContent).toMatch(/·/);
      if (index < 14) fireEvent.click(screen.getByRole("button", { name: "Next record" }));
    }
  });

  it("side navigation visits all records and opens each featured species", () => {
    const onEnter = vi.fn();
    render(<Harness onEnter={onEnter} />);
    for (let index = 0; index < 15; index++) {
      if (index < 3) {
        fireEvent.click(screen.getByRole("button", { name: /Enter Story/ }));
        expect(onEnter).toHaveBeenLastCalledWith(READER_RECORDS[index]?.species);
      }
      if (index < 14) fireEvent.click(screen.getByRole("button", { name: "Next record" }));
    }
    expect(screen.getByText("15 / 15")).toBeTruthy();
    for (let index = 14; index > 0; index--) fireEvent.click(screen.getByRole("button", { name: "Previous record" }));
    expect(screen.getByText("01 / 15")).toBeTruthy();
    expect(onEnter).toHaveBeenCalledTimes(3);
  });

  it("disables Previous on 01 and Next on 15, arrows step through", () => {
    render(<Harness />);
    expect(screen.getByText("01 / 15")).toBeTruthy();
    expect((screen.getByRole("button", { name: /Previous/ }) as HTMLButtonElement).disabled).toBe(true);
    for (let k = 0; k < 20; k++) fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText("15 / 15")).toBeTruthy();
    expect((screen.getByRole("button", { name: /Next/ }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(screen.getByText("14 / 15")).toBeTruthy();
  });

  it("Escape closes; Enter Story only on featured records", () => {
    const onClose = vi.fn(); const onEnter = vi.fn();
    render(<Harness onClose={onClose} onEnter={onEnter} />);
    fireEvent.click(screen.getByRole("button", { name: /Enter Story/ }));
    expect(onEnter).toHaveBeenCalledWith(READER_RECORDS[0]?.species);
    for (let k = 0; k < 3; k++) fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.queryByRole("button", { name: /Enter Story/ })).toBeNull();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });
});

describe("Archive quick index", () => {
  it("opens the list of 15, jumps to a record, updates progress and closes", () => {
    render(<Harness />);
    const trigger = screen.getByRole("button", { name: /Archive · All 15 records/ });
    fireEvent.click(trigger);
    const items = screen.getByRole("list", { name: "All archive records" }).querySelectorAll("button");
    expect(items).toHaveLength(15);
    expect(items[0]?.getAttribute("aria-current")).toBe("true");
    fireEvent.click(items[4]!);
    expect(screen.getByText("05 / 15")).toBeTruthy();
    expect(screen.queryByRole("list", { name: "All archive records" })).toBeNull();
  });

  it("Escape closes the index first, not the reader", () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: /Archive · All 15 records/ }));
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("list", { name: "All archive records" })).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("hides the scroll hint only once the index reaches its last record", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: /Archive · All 15 records/ }));
    const list = screen.getByRole("list", { name: "All archive records" });
    const hint = document.querySelector(".ea-reader-toc-more") as HTMLElement;
    expect(hint.textContent).toContain("Scroll for more species");
    Object.defineProperty(list, "scrollHeight", { configurable: true, value: 600 });
    Object.defineProperty(list, "clientHeight", { configurable: true, value: 300 });
    Object.defineProperty(list, "scrollTop", { configurable: true, writable: true, value: 0 });
    fireEvent.scroll(list);
    expect(hint.getAttribute("data-at-end")).toBeNull();
    Object.defineProperty(list, "scrollTop", { configurable: true, writable: true, value: 300 });
    fireEvent.scroll(list);
    expect(hint.getAttribute("data-at-end")).toBe("true");
  });
});
