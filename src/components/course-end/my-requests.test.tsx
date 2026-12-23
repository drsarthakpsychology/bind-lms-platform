// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

import type { CourseRequestBody, MyCourseRequests } from "@/lib/app-api/contract";
import { MyRequests } from "./my-requests";

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
  window.localStorage.clear();
});

const data = { v: 1, ready: true, certificate: true, items: [] } as unknown as MyCourseRequests;
const press = (name: string | RegExp) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));
const put = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const id = expect.stringMatching(/^cr-/);

function open() {
  const send = vi.fn(async (_b: CourseRequestBody) => ({ ok: true as const, data: {} as never }));
  render(<MyRequests data={data} send={send} cancel={vi.fn()} draftFor="u1" />);
  return send;
}

describe("asking for a letter, the certificate, my data", () => {
  it("a letter: three short answers, the lines about me, check, send; the same body as before", async () => {
    const send = open();
    await press(/letter/i);
    await press("Next");
    expect(send).not.toHaveBeenCalled();
    expect(screen.getAllByRole("alert")).toHaveLength(2);
    put(/What is it for/, " A master's course ");
    put(/Who is it written to/, "The admissions office");
    await press("Next");
    put(/A few lines about you/, "I liked the OPD days.");
    await press("Check answers");
    await press("Send request");
    expect(send).toHaveBeenCalledWith({ kind: "letter", purpose: "A master's course", addressedTo: "The admissions office", neededBy: null, about: "I liked the OPD days.", clientId: id });
    expect(screen.getByText("Sent")).toBeInTheDocument();
  });

  it("collecting the certificate is one screen: the tap never sends by itself", async () => {
    const send = open();
    await press(/certificate/i);
    fireEvent.click(screen.getByRole("radio", { name: "I will collect it" }));
    await act(async () => void (await new Promise((r) => setTimeout(r, 400))));
    expect(send).not.toHaveBeenCalled();
    await press("Send request");
    expect(send).toHaveBeenCalledWith({ kind: "certificate", delivery: "collect", clientId: id });
  });

  it("by post: address and phone, and the address never waits in the browser", async () => {
    const send = open();
    await press(/certificate/i);
    fireEvent.click(screen.getByRole("radio", { name: "Send by post" }));
    await press("Next");
    put(/Full address/, "12 Hill Road, Pune 411001");
    expect(JSON.stringify({ ...window.localStorage })).not.toContain("Hill Road");
    await press("Next");
    put(/Phone number/, "9876543210");
    await press("Check answers");
    await press("Send request");
    expect(send).toHaveBeenCalledWith({ kind: "certificate", delivery: "post", address: "12 Hill Road, Pune 411001", phone: "+91 9876543210", clientId: id });
  });

  it("my data: nothing to fill, one press", async () => {
    const send = open();
    await press(/data/i);
    expect(screen.queryByText("Check your answers")).toBeNull();
    await press("Send request");
    expect(send).toHaveBeenCalledWith({ kind: "data", clientId: id });
  });
});
