import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { ArchiveReader, READER_RECORDS } from "@/components/atlas/ArchiveReader";

function Harness({ onEnter = () => {}, onClose = () => {} }: { onEnter?: (s: unknown) => void; onClose?: () => void }) {
  const [i, setI] = useState(0);
  return <ArchiveReader index={i} onIndex={setI} onClose={onClose} onEnterStory={onEnter} />;
}

describe("Browse All 15 reader", () => {
  it("contains exactly 15 records, featured first", () => {
    expect(READER_RECORDS).toHaveLength(15);
    expect(READER_RECORDS.slice(0, 3).map((r) => r.id)).toEqual(["kauai-oo", "thylacine", "lonesome-george"]);
    expect(READER_RECORDS.filter((r) => r.species)).toHaveLength(3);
  });

  it("every record has an image credit or a credited external photograph", () => {
    for (const r of READER_RECORDS) expect(r.image?.credit || r.image?.source || r.photographSource).toBeTruthy();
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
    expect(onEnter).toHaveBeenCalledWith(READER_RECORDS[0]!.species);
    for (let k = 0; k < 3; k++) fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.queryByRole("button", { name: /Enter Story/ })).toBeNull();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });
});
