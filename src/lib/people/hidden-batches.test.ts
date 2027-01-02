import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ roster: vi.fn(), sight: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("./roster-data", () => ({ loadRoster: h.roster }));
vi.mock("./sight", () => ({ adminSight: h.sight }));
import { loadHiddenBatches } from "./hidden-batches";
import { findHidden, foundHiddenLine, hiddenLine } from "./hidden-batches-words";

const person = (id: string, name: string, cohorts: string[]) => ({ id, name, email: `${id}@example.com`, roll: null, mobile: null, cohorts: cohorts.map((c) => ({ id: c, name: c })) });
const sight = {
  batches: [{ id: "a", name: "Batch A", ended: false, seen: true }, { id: "b", name: "Batch B", ended: false, seen: false }, { id: "old", name: "Old", ended: true, seen: false }],
  hiddenPeople: new Set(["u2", "u3"]),
};

describe("hidden batches", () => {
  it("counts only who is left out because of a running hidden batch", async () => {
    h.sight.mockResolvedValue(sight);
    h.roster.mockResolvedValue({ everyone: [person("u1", "Asha Rao", ["a", "b"]), person("u2", "Kabir Sen", ["b"]), person("u3", "Past One", ["old"])] });
    const r = await loadHiddenBatches();
    expect(r).toMatchObject({ batches: [{ id: "b", name: "Batch B" }], students: 1, people: [{ id: "u2", batch: "Batch B" }] });
    expect(hiddenLine(r!)).toBe("1 batch is hidden (1 student).");
    expect(foundHiddenLine(findHidden(r, " kabir "))).toBe("Kabir Sen is in Batch B, which is hidden.");
    expect(findHidden(r, "")).toEqual([]);
  });
  it("is null, never an error, when it cannot be read", async () => {
    h.sight.mockRejectedValue(new Error("down"));
    expect(await loadHiddenBatches()).toBeNull();
  });
});
