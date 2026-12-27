// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ say: vi.fn(), del: vi.fn(), preview: vi.fn(), keep: vi.fn(async () => ({ error: null })) }));
vi.mock("sonner", () => ({ toast: { success: h.say, error: h.say } }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/app/(dashboard)/admin/remove/actions", () => ({ deleteBatchForGood: h.del, previewDelete: h.preview, endBatchKeep: h.keep, reopenBatch: vi.fn(), deletePersonAccount: vi.fn(), removePersonAccess: vi.fn(), restorePersonAccess: vi.fn() }));

import { EndSheet } from "./end-sheet";

const target = { kind: "batch" as const, id: "c1", name: "Cohort 1", confirmWord: "Cohort 1", ended: false };
const open = () => render(<EndSheet target={target} open onOpenChange={() => undefined} start="delete" />);
const confirm = () => screen.getByTestId("remove-confirm") as HTMLButtonElement;
const type = () => fireEvent.change(screen.getByTestId("remove-typed"), { target: { value: "cohort 1" } });

beforeEach(() => {
  h.del.mockReset();
  h.preview.mockReset().mockResolvedValue({ word: "Cohort 1", students: 2, stay: 1, counts: [], staying: [{ id: "b", name: "Bela", attendance: 12, cases: 1, logs: 0, papers: 0 }] });
});

describe("deleting a batch", () => {
  it("names who stays with their numbers, offers End, keep records first, and needs its own tick", async () => {
    h.del.mockResolvedValue({ error: null, left: 0, done: true });
    open();
    expect((await screen.findByTestId("staying")).textContent).toContain("Bela: 12 attendance marks, 1 case");
    type();
    expect(confirm().disabled).toBe(true);
    fireEvent.click(screen.getByTestId("staying-tick"));
    await waitFor(() => expect(confirm().disabled).toBe(false));
    fireEvent.click(confirm());
    await screen.findByText("Done");
    expect(h.del).toHaveBeenCalledWith("c1", "cohort 1", true);
  });

  it("End, keep records goes to the safe ending", async () => {
    open();
    fireEvent.click(await screen.findByTestId("staying-keep"));
    expect(await screen.findByText("End Cohort 1 and keep the records?")).toBeTruthy();
    expect(h.del).not.toHaveBeenCalled();
  });

  it("an unfinished delete never says Done, and Delete can be pressed again", async () => {
    h.preview.mockResolvedValue({ word: "Cohort 1", students: 2, stay: 0, counts: [], staying: [] });
    h.del.mockResolvedValueOnce({ error: null, left: 1, done: false, warning: "Some of it could not be deleted just now." }).mockResolvedValue({ error: null, left: 0, done: true });
    open();
    await screen.findByTestId("delete-counts");
    type();
    await waitFor(() => expect(confirm().disabled).toBe(false));
    fireEvent.click(confirm());
    expect(await screen.findByText("Some of it could not be deleted just now.")).toBeTruthy();
    expect(screen.queryByText("Done")).toBeNull();
    await waitFor(() => expect(confirm().disabled).toBe(false));
    fireEvent.click(confirm());
    expect(await screen.findByText("Done")).toBeTruthy();
  });
});

describe("the page the sheet stands in is gone", () => {
  it("the last words are said as a notice", async () => {
    h.preview.mockResolvedValue({ word: "Cohort 1", students: 0, stay: 0, counts: [], staying: [] });
    let answer: (v: unknown) => void = () => undefined;
    h.del.mockReturnValue(new Promise((r) => (answer = r)));
    const { unmount } = open();
    await screen.findByTestId("delete-counts");
    type();
    await waitFor(() => expect(confirm().disabled).toBe(false));
    fireEvent.click(confirm());
    unmount();
    answer({ error: null, left: 0, done: true });
    await waitFor(() => expect(h.say).toHaveBeenCalledWith("Cohort 1 and everything of the batch is deleted.", expect.anything()));
  });
});
