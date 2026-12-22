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
import { LongPractice } from "./long-practice";

const ANSWER = ["## Introduction", "Depression is **common**.", "## The HPA axis", "- Cortisol rises", "- Feedback fails", "| Feature | ICD-11 |", "|---|---|", "| Duration | 2 weeks |", "## Conclusion", "Treatable."].join("\n");

describe("model answer format", () => {
  it("renders headings, bullets and table rows, with a diagram after its heading", async () => {
    const { container } = render(<LongAnswerBody blocks={parseLongAnswer(ANSWER)} visuals={[{ kind: "flow", data: {}, caption: "The HPA axis" }, { kind: "flow", data: { boom: true }, caption: "Broken one" }]} />);
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Introduction", "The HPA axis", "Conclusion"]);
    // The first heading is open; the rest open on a tap.
    expect(Array.from(container.querySelectorAll("details")).map((d) => d.open)).toEqual([true, false, false]);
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

describe("LongPractice", () => {
  beforeEach(() => window.localStorage.clear());
  const props = {
    id: "lq-test",
    viewerId: "u1",
    plan: ["Define it", "Give features"],
    keyPoints: ["Defines depression", "Names core features", "Mentions duration"],
    pitfalls: ["Writing a list with no explanation"],
    answer: <p>The full model answer.</p>,
    study: { href: "/study/depression/8-1", label: "Open in Study: Depression" },
    prev: null,
    next: "/prep/psychopathology/long/m-depression/next",
  };

  it("hides the plan and the answer until asked, then shows them in learning order", () => {
    render(<LongPractice {...props} />);
    expect(screen.queryByText("The full model answer.")).toBeNull();
    expect(screen.queryByText("Give features")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Show answer/ }));
    expect(screen.getByText("The full model answer.")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "The plan" })).toHaveTextContent("Give features");
    const order = ["The plan", "Did you cover these?", "The full answer", "Common mistakes"].map((t) => screen.getByText(t));
    order.slice(1).forEach((n, i) => expect(order[i].compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy());
    expect(screen.getByText("Writing a list with no explanation")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("You covered 0 of 3");
    fireEvent.click(screen.getByRole("checkbox", { name: "Defines depression" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Mentions duration" }));
    expect(screen.getByRole("status")).toHaveTextContent("You covered 2 of 3");
    fireEvent.click(screen.getByRole("checkbox", { name: "Mentions duration" }));
    expect(screen.getByRole("status")).toHaveTextContent("You covered 1 of 3");
  });

  it("has a box to write your own answer: kept on this device, shown beside the model answer, never required", () => {
    const first = render(<LongPractice {...props} />);
    const area = screen.getByLabelText("Your answer");
    fireEvent.change(area, { target: { value: "Low mood for two weeks.\nLoss of interest." } });
    expect(screen.getByText("8 words")).toBeInTheDocument();
    expect(screen.getByText("Kept on this device")).toBeInTheDocument();
    expect(window.localStorage.getItem("vibha.prepLong.v1.u.u1.draft.lq-test")).toBe("Low mood for two weeks.\nLoss of interest.");
    // A later visit: the text is back.
    first.unmount();
    render(<LongPractice {...props} />);
    expect(screen.getByLabelText("Your answer")).toHaveValue("Low mood for two weeks.\nLoss of interest.");
    // After Show answer it reads beside the model answer, and can still be changed.
    fireEvent.click(screen.getByRole("button", { name: /Show answer/ }));
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByRole("region", { name: "Your answer" })).toHaveTextContent("Low mood for two weeks.");
    expect(screen.getByText("The full model answer.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Change/ }));
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "" } });
    expect(window.localStorage.getItem("vibha.prepLong.v1.u.u1.draft.lq-test")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Done/ }));
    expect(screen.queryByRole("region", { name: "Your answer" })).toBeNull();
  });

  it("two students on one browser never see each other's writing, ticks or lists, and keys from before are not read", () => {
    // Left by an older version, with no person in the key.
    window.localStorage.setItem("vibha.prepLong.v1.draft.lq-test", "old shared text");
    window.localStorage.setItem("vibha.prepLong.v1.saved", JSON.stringify(["lq-test"]));
    const a = render(<LongPractice {...props} viewerId="student-a" />);
    expect(screen.getByLabelText("Your answer")).toHaveValue("");
    expect(screen.getByRole("button", { name: "Save for later" })).toHaveAttribute("aria-pressed", "false");
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "A's private answer" } });
    fireEvent.click(screen.getByRole("button", { name: "Save for later" }));
    fireEvent.click(screen.getByRole("button", { name: /Show answer/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Defines depression" }));
    a.unmount();

    const b = render(<LongPractice {...props} viewerId="student-b" />);
    expect(screen.getByLabelText("Your answer")).toHaveValue("");
    expect(screen.queryByText("A's private answer")).toBeNull();
    expect(screen.getByRole("button", { name: "Save for later" })).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(screen.getByRole("button", { name: /Show answer/ }));
    expect(screen.getByRole("status")).toHaveTextContent("You covered 0 of 3");
    b.unmount();

    render(<LongPractice {...props} viewerId="student-a" />);
    expect(screen.getByLabelText("Your answer")).toHaveValue("A's private answer");
    expect(screen.getByRole("button", { name: "Saved" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: /Show answer/ }));
    expect(screen.getByRole("status")).toHaveTextContent("You covered 1 of 3");
  });

  it("saves to the two lists", () => {
    render(<LongPractice {...props} />);
    fireEvent.click(screen.getByRole("button", { name: "Save for later" }));
    expect(screen.getByRole("button", { name: "Saved" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Practise again" }));
    expect(JSON.parse(window.localStorage.getItem("vibha.prepLong.v1.u.u1.again") ?? "[]")).toEqual(["lq-test"]);
    expect(screen.getByRole("link", { name: /Next/ })).toHaveAttribute("href", props.next);
    expect(screen.getByRole("link", { name: /Open in Study/ })).toHaveAttribute("href", "/study/depression/8-1");
  });

  it("still works when storage is blocked", () => {
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    render(<LongPractice {...props} id="lq-blocked" />);
    fireEvent.click(screen.getByRole("button", { name: /Show answer/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Defines depression" }));
    expect(screen.getByRole("status")).toHaveTextContent("You covered 1 of 3");
    spy.mockRestore();
  });

  it("the topic's last answer ends with one way on: back to the topic", () => {
    render(<LongPractice {...props} next={null} done={{ href: "/prep/psychopathology/long/m-depression", label: "Back to Depression" }} />);
    expect(screen.getByRole("link", { name: /Back to Depression/ })).toHaveAttribute("href", "/prep/psychopathology/long/m-depression");
    expect(screen.queryByRole("link", { name: /^Next/ })).toBeNull();
  });
});
