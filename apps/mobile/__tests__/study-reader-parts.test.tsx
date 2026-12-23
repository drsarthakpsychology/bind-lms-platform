import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render as draw, screen } from "@testing-library/react-native";
import * as React from "react";

import { sectionContentView } from "@/api/adapt-learn";
import { sectionContent } from "@/api/mock/fixtures";
import { partHeading, ReaderBody } from "@/screens/study/reader";
import { Table } from "@/study/blocks";
import { LinkPress, Rich, TermPress } from "@/study/rich";

// The Ask button on each part reads the saved account.
const qc = new QueryClient();
const render = (ui: React.ReactElement) => draw(ui, { wrapper: ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider> });
const base = sectionContent("m02", "s1")!;
const p = (text: string) => ({ t: "p" as const, text });

describe("the parts of a section", () => {
  it("prints one heading for each part, also for a section saved before the parts changed", () => {
    const old = { ...base, chunks: [{ title: base.section.title, words: 1, blocks: [p("a")] }, { title: "The signs", words: 1, blocks: [{ t: "h3" as const, text: "The signs [core]" }, p("b")] }] };
    expect(partHeading(old, 0).heading).toBeNull();
    expect(partHeading(old, 1)).toEqual({ heading: "The signs", blocks: [p("b")] });
  });

  it("a part that carries on says so in one small line", async () => {
    const s = { ...base, chunks: [base.chunks[0]!, { title: "The signs, continued", under: "The signs", quiet: true, words: 1, blocks: [p("more")] }, { title: "Panic or heart attack?", under: "The signs", words: 1, blocks: [p("x")] }] };
    const v = await render(<ReaderBody s={s} part={1} finished={false} />);
    expect(screen.getAllByText(/The signs/)).toHaveLength(1);
    await v.rerender(<ReaderBody s={s} part={2} finished={false} />);
    expect(screen.getByText("The signs")).toBeTruthy();
    expect(screen.getByText("Panic or heart attack?")).toBeTruthy();
  });

  it("the end of a section leaves the checkpoint's questions to the checkpoint", async () => {
    await render(<ReaderBody s={base} part={0} finished />);
    expect(screen.getByTestId("reader-end")).toBeTruthy();
    expect(screen.queryByTestId("practice-0")).toBeNull();
  });

  it("keeps the new fields the server sends", () => {
    const s = sectionContentView({ ...base, chunks: [{ title: "X", words: 1, blocks: [], tag: "extra", under: "Y", quiet: true }], words: [{ word: "affect", means: "Shown feeling." }, { word: "" }] });
    expect(s.chunks[0]).toMatchObject({ tag: "extra", under: "Y", quiet: true });
    expect(s.words).toEqual([{ word: "affect", means: "Shown feeling." }]);
  });
});

describe("links to other sections", () => {
  it("only the listed words open a section, other italic words stay text", async () => {
    const open = jest.fn();
    const s = sectionContentView({ ...base, links: [{ word: "a learned fear", moduleId: "anxiety", sectionId: "1-2" }, { word: "x" }] });
    expect(s.links).toEqual([{ word: "a learned fear", moduleId: "anxiety", sectionId: "1-2" }]);
    await render(
      <LinkPress.Provider value={new Map([["a learned fear", open]])}>
        <Rich text="It is *very* like *a learned fear*." />
      </LinkPress.Provider>,
    );
    await fireEvent.press(screen.getByText("very"));
    expect(open).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText("a learned fear"));
    expect(open).toHaveBeenCalledTimes(1);
  });
});

describe("tables", () => {
  it("fit the width: two lists, a comparison, or one block a row", async () => {
    const v = await render(<Table look="lists" head={["Serious", "Common"]} rows={[["Neutropenia", "Sedation"], ["", "Weight gain"]]} />);
    expect(screen.getByTestId("table-lists")).toBeTruthy();
    await v.rerender(<Table look="compare" head={["", "Fear", "Anxiety"]} rows={[["Threat", "Now", "Later"]]} />);
    expect(screen.getByTestId("table-compare")).toBeTruthy();
    // An answer saved by an older server has no look.
    await v.rerender(<Table head={["Type", "Meaning", "Example"]} rows={[["Mood", "Climate", "Low"]]} />);
    expect(screen.getByTestId("table-rows")).toBeTruthy();
    expect(screen.getByText("Meaning")).toBeTruthy();
  });

  it("a key word in a cell can be tapped", async () => {
    const seen = jest.fn();
    await render(
      <TermPress.Provider value={seen}>
        <Table head={["Type", "Meaning", "Example"]} rows={[["Mood", "`affect`", "Low"]]} />
      </TermPress.Provider>,
    );
    await fireEvent.press(screen.getByText("affect"));
    expect(seen).toHaveBeenCalledWith("affect");
  });
});
