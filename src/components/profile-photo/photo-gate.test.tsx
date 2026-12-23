// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({ refresh: vi.fn(), path: "/dashboard" }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: nav.refresh }), usePathname: () => nav.path }));
vi.mock("@/lib/auth/actions", () => ({ logout: async () => undefined }));

import { AskPermission } from "@/components/permissions/ask-permission";
import { PhotoGate } from "./photo-gate";

/** jsdom draws nothing: a picture that "loads" and a canvas that hands back a blob. */
class Pic {
  naturalWidth = 900;
  naturalHeight = 1200;
  onload?: () => void;
  set src(_: string) {
    setTimeout(() => this.onload?.(), 0);
  }
  decode = async () => undefined;
}
const send = vi.fn();
beforeEach(() => {
  nav.refresh.mockReset();
  send.mockReset();
  vi.stubGlobal("Image", Pic);
  vi.stubGlobal("fetch", send);
  URL.createObjectURL = () => "blob:x";
  URL.revokeObjectURL = () => undefined;
  HTMLCanvasElement.prototype.getContext = (() => ({ fillRect() {}, drawImage() {} })) as never;
  HTMLCanvasElement.prototype.toBlob = function (done: BlobCallback) {
    done(new Blob(["x"], { type: "image/jpeg" }));
  };
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function choose() {
  render(<PhotoGate userId="u1" why="first" whatsappHref="https://wa.me/1" />);
  fireEvent.change(screen.getByTestId("photo-choose"), { target: { files: [new File(["x"], "me.jpg", { type: "image/jpeg" })] } });
  fireEvent.click(await screen.findByRole("button", { name: "Save photo" }));
}
const answer = (status: number, body: object) => Promise.resolve(new Response(JSON.stringify(body), { status }));

describe("the photo step on the website", () => {
  it("saves to the student's own address, then opens VIBHA", async () => {
    send.mockImplementation(() => answer(200, { version: "v1" }));
    await choose();
    await screen.findByText("Looking good");
    expect(send).toHaveBeenCalledWith("/api/photo/u1", expect.objectContaining({ method: "PUT" }));
    expect(nav.refresh).toHaveBeenCalled();
  });
  it("offers to carry on for today only after a real failure", async () => {
    send.mockImplementation((url: string) => (url.includes("do=later") ? answer(200, { ok: true }) : Promise.reject(new TypeError("offline"))));
    await choose();
    fireEvent.click(await screen.findByRole("button", { name: "Carry on for today" }));
    await waitFor(() => expect(nav.refresh).toHaveBeenCalled());
    expect(send).toHaveBeenCalledWith("/api/photo/u1?do=later", expect.objectContaining({ method: "POST" }));
  });
  it("a bad picture gets no way round", async () => {
    send.mockImplementation(() => answer(400, { error: "That photo is too small. Choose a bigger one.", later: false }));
    await choose();
    await screen.findByText("That photo is too small. Choose a bigger one.");
    expect(screen.queryByRole("button", { name: "Carry on for today" })).toBeNull();
  });
  it("sign out, help and marking attendance are always there", () => {
    render(<PhotoGate userId="u1" why="clearer" whatsappHref="https://wa.me/1" />);
    expect(screen.getByRole("button", { name: "Sign out" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Get help" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Mark attendance" }).getAttribute("href")).toBe("/attendance/scan");
  });
});

describe("a permission on the website", () => {
  it("says why before the browser asks, and how to turn it on after a no", async () => {
    const getUserMedia = vi.fn().mockRejectedValue(Object.assign(new Error("no"), { name: "NotAllowedError" }));
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia } });
    render(<AskPermission kind="microphone" why="So the patient can hear you." instead="You can type to the patient." />);
    expect(screen.getByText("So the patient can hear you.")).toBeTruthy();
    expect(getUserMedia).not.toHaveBeenCalled();
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Continue" })));
    expect(await screen.findByText("The microphone is off for VIBHA")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Continue" })).toBeNull();
  });
});
