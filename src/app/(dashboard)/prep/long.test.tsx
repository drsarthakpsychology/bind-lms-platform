// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { parseLongAnswer } from "@/lib/prep/long";

vi.mock("@/components/study/widgets", () => ({
  Widget: ({ kind, data }: { kind: string; data: { boom?: boolean } }) => {
    if (data.boom) throw new Error("bad widget data");
    return <p>{`Diagram: ${kind}`}</p>;
  },
  ViewOnly: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

import { LongAnswerBody } from "./long-ui";

const ANSWER = ["## Introduction", "Depression is **common**.", "## The HPA axis", "- Cortisol rises", "- Feedback fails", "| Feature | ICD-11 |", "|---|---|", "| Duration | 2 weeks |", "## Conclusion", "Treatable."].join("\n");

describe("model answer format", () => {
  it("renders headings, bullets and table rows, with a diagram after its heading", async () => {
    const { container } = render(<LongAnswerBody blocks={parseLongAnswer(ANSWER)} visuals={[{ kind: "flow", data: {}, caption: "The HPA axis" }, { kind: "flow", data: { boom: true }, caption: "Broken one" }]} />);
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Introduction", "The HPA axis", "Conclusion"]);
    expect(screen.getByText("common").tagName).toBe("STRONG");
    expect(screen.getByText("Cortisol rises").closest("ul")).not.toBeNull();
    expect(screen.getAllByText("2 weeks").length).toBeGreaterThan(0);
    expect(await screen.findByText("Diagram: flow")).toBeInTheDocument();
    await new Promise((r) => setTimeout(r, 30));
    // The diagram sits between its section and the next heading; the broken one is left out.
    const all = Array.from(container.querySelectorAll("h3, [data-visual]"));
    expect(all.map((n) => (n.tagName === "H3" ? n.textContent : "visual"))).toEqual(["Introduction", "The HPA axis", "visual", "Conclusion"]);
    expect(screen.queryByText("Broken one")).toBeNull();
    expect(screen.getByText("Treatable.")).toBeInTheDocument();
  });
});
