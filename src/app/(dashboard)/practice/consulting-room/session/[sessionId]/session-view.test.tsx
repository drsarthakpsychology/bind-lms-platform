// @vitest-environment jsdom
import * as React from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/lib/haptics", () => ({ haptic: vi.fn() }));
vi.mock("./debrief-view", () => ({ DebriefView: () => <p>Debrief</p> }));

import { SimSessionView } from "./session-view";

const fetchMock = vi.fn();
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const reply = (extra: object = {}) => json({ reply: "Some days, yes.", delivery: [], aiFallback: false, ...extra });
const TURNS = [
  { id: "a", role: "patient" as const, content: "I can't sleep." },
  { id: "b", role: "student" as const, content: "Since when?" },
];

function open(props: Partial<React.ComponentProps<typeof SimSessionView>> = {}) {
  render(<SimSessionView sessionId="s1" patientName="Ravi" difficulty="guarded" initialTurns={TURNS} {...props} />);
}
async function say(text: string) {
  fireEvent.change(screen.getByRole("textbox", { name: /Your message/ }), { target: { value: text } });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
  });
}
const sent = (k: number) => JSON.parse(String((fetchMock.mock.calls[k]![1] as RequestInit).body)) as { message: string; messageId: string };

beforeEach(() => {
  localStorage.clear();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  Element.prototype.scrollTo = vi.fn() as never;
});
afterEach(() => vi.unstubAllGlobals());

describe("the student's own safety in the patient chat", () => {
  it("a first-person statement pauses the role-play, sends nothing, and the student can go back", async () => {
    open();
    await say("I want to die");
    expect(screen.getByRole("heading", { name: "Let's pause the practice" })).toBe(document.activeElement);
    expect(screen.getByRole("link", { name: /Tele-MANAS 14416/ }).getAttribute("href")).toBe("tel:14416");
    expect(screen.getByRole("link", { name: /112/ }).getAttribute("href")).toBe("tel:112");
    expect(fetchMock).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Go back to the practice" }));
    expect(screen.getByText("Since when?")).toBeTruthy();
    expect(screen.queryByText("I want to die")).toBeNull();
  });

  it("asking the patient goes to the patient, with no help line", async () => {
    fetchMock.mockResolvedValue(reply());
    open();
    await say("Do you want to die?");
    expect(sent(0).message).toBe("Do you want to die?");
    expect(screen.queryByTestId("quiet-help")).toBeNull();
    expect(screen.queryByText("Let's pause the practice")).toBeNull();
  });

  it("unsure: the message goes and one quiet line shows", async () => {
    fetchMock.mockResolvedValue(reply());
    open();
    await say("I am not suicidal");
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(screen.getByTestId("quiet-help").textContent).toMatch(/14416.*112/);
  });
});

describe("the conversation is honest and safe to resume", () => {
  it("says when the reply is a backup line", async () => {
    fetchMock.mockResolvedValue(reply({ aiFallback: true }));
    open();
    await say("How is your sleep?");
    expect(screen.getByText("Backup replies, not the live patient.")).toBeTruthy();
  });

  it("sends the same message id again after a dropped connection", async () => {
    fetchMock.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(reply());
    open();
    await say("How is your sleep?");
    expect(screen.getByRole("alert").textContent).toContain("connection dropped");
    await say("How is your sleep?");
    expect(sent(1).messageId).toBe(sent(0).messageId);
  });

  it("changed words after a dropped connection: the saved conversation is shown first", async () => {
    fetchMock
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(json({ turns: [...TURNS, { id: "c", role: "student", content: "How is your sleep?" }, { id: "d", role: "patient", content: "Bad." }] }))
      .mockResolvedValueOnce(reply());
    open();
    await say("How is your sleep?");
    await say("Do you eat well?");
    expect(screen.getByText("Bad.")).toBeTruthy();
    expect(screen.getAllByText("How is your sleep?")).toHaveLength(1);
  });

  it("reopened with the time used up: asks, never scores by itself", async () => {
    open({ secondsUsed: 13 * 60 });
    const box = await screen.findByRole("dialog");
    expect(within(box).getByText("Finish or continue?")).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
    fireEvent.click(within(box).getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("a debrief that fails says so inside the open box", async () => {
    fetchMock.mockResolvedValue(json({ error: "AI unavailable" }, 503));
    open();
    fireEvent.click(screen.getByRole("button", { name: /Finish & debrief/ }));
    const box = await screen.findByRole("dialog");
    await act(async () => {
      fireEvent.click(within(box).getByRole("button", { name: "Finish session" }));
    });
    expect(within(box).getByRole("alert").textContent).toContain("couldn't be generated");
  });
});
