// @vitest-environment jsdom
import * as React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

import { someFailed, useOptimisticSave, useRowPatches } from "./optimistic";

function Switch({ save }: { save: (v: boolean) => Promise<{ error: string | null }> }) {
  const s = useOptimisticSave(false);
  return (
    <div>
      <button type="button" onClick={() => s.commit(!s.shown, () => save(!s.shown))}>
        {s.shown ? "On" : "Off"}
      </button>
      {s.error ? <p role="alert">{s.error}</p> : null}
    </div>
  );
}

describe("useOptimisticSave", () => {
  it("shows the new value on the tap and keeps it when the save works", async () => {
    let done!: (v: { error: null }) => void;
    const save = vi.fn(() => new Promise<{ error: null }>((r) => (done = r)));
    render(<Switch save={save} />);
    fireEvent.click(screen.getByRole("button", { name: "Off" }));
    expect(screen.getByRole("button", { name: "On" })).toBeInTheDocument();
    await act(async () => done({ error: null }));
    expect(screen.getByRole("button", { name: "On" })).toBeInTheDocument();
    expect(refresh).toHaveBeenCalled();
  });

  it("goes back and says why when the save fails", async () => {
    const save = vi.fn(async () => ({ error: "Not authorized." }));
    render(<Switch save={save} />);
    fireEvent.click(screen.getByRole("button", { name: "Off" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Not authorized."));
    // The value goes back when the save's transition ends, which can be a tick after the line shows.
    await waitFor(() => expect(screen.getByRole("button", { name: "Off" })).toBeInTheDocument());
  });

  it("sends once when tapped twice while waiting", async () => {
    let done!: (v: { error: null }) => void;
    const save = vi.fn(() => new Promise<{ error: null }>((r) => (done = r)));
    render(<Switch save={save} />);
    fireEvent.click(screen.getByRole("button", { name: "Off" }));
    fireEvent.click(screen.getByRole("button", { name: "On" }));
    await act(async () => done({ error: null }));
    expect(save).toHaveBeenCalledTimes(1);
  });
});

function Rows({ rows }: { rows: { id: string; v: string }[] }) {
  const p = useRowPatches<string>(rows);
  return (
    <div>
      {rows.map((r) => (
        <span key={r.id}>{`${r.id}:${p.patches.get(r.id) ?? r.v}`}</span>
      ))}
      <button type="button" onClick={() => p.set(["a", "b"], "x")}>set</button>
      <button type="button" onClick={() => p.drop(["b"])}>drop</button>
      <button type="button" onClick={() => p.settle(["a"])}>settle</button>
    </div>
  );
}

describe("useRowPatches", () => {
  it("lays patches over rows, drops failed ones at once, and keeps a running one through a refresh", () => {
    const first = [
      { id: "a", v: "1" },
      { id: "b", v: "2" },
    ];
    const { rerender } = render(<Rows rows={first} />);
    fireEvent.click(screen.getByText("set"));
    expect(screen.getByText("a:x")).toBeInTheDocument();
    fireEvent.click(screen.getByText("drop"));
    expect(screen.getByText("b:2")).toBeInTheDocument();
    expect(screen.getByText("a:x")).toBeInTheDocument();
    // Fresh rows while a's save is still running: a keeps its new value (no flicker back).
    rerender(<Rows rows={[{ id: "a", v: "1" }, { id: "b", v: "2" }]} />);
    expect(screen.getByText("a:x")).toBeInTheDocument();
    // The save finished: the patch stays until the next fresh rows, which are the truth.
    fireEvent.click(screen.getByText("settle"));
    expect(screen.getByText("a:x")).toBeInTheDocument();
    rerender(<Rows rows={[{ id: "a", v: "9" }, { id: "b", v: "2" }]} />);
    expect(screen.getByText("a:9")).toBeInTheDocument();
  });

  it("an older save that ends late cannot settle or undo a newer change to the same row", () => {
    const rows = [{ id: "order", v: "abc" }];
    const tok: number[] = [];
    function Order() {
      const p = useRowPatches<string>(rows);
      return (
        <div>
          <span>{`now:${p.patches.get("order") ?? rows[0].v}`}</span>
          <button type="button" onClick={() => tok.push(p.set(["order"], "bac"))}>first</button>
          <button type="button" onClick={() => tok.push(p.set(["order"], "bca"))}>second</button>
          <button type="button" onClick={() => p.drop(["order"], tok[0])}>first fails</button>
        </div>
      );
    }
    render(<Order />);
    fireEvent.click(screen.getByText("first"));
    fireEvent.click(screen.getByText("second"));
    fireEvent.click(screen.getByText("first fails"));
    expect(screen.getByText("now:bca")).toBeInTheDocument();
  });
});

describe("someFailed", () => {
  it("says how many did not save, in plain words", () => {
    expect(someFailed("Locked", 3, 1)).toBe("Locked: 3. 1 did not save and went back to how it was.");
    expect(someFailed("Unlocked", 0, 2)).toBe("Unlocked: 0. 2 did not save and went back to how they were.");
  });
});

// Keep React in scope for JSX in older transforms.
void React;
