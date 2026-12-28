// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }));

import { firstFacts, frontView } from "@/lib/front/facts";
import { readCall, TRAP } from "@/lib/front/call-request";
import { CallForm } from "./call-form";
import { CALL } from "./words";

const NOW = Date.parse("2026-12-28T10:00:00+05:30");
const show = () => {
  document.body.innerHTML = `<section id="call">${renderToStaticMarkup(<CallForm v={frontView(firstFacts(NOW), NOW)} />)}</section>`;
  return document.querySelector("form")!;
};
afterEach(() => vi.unstubAllGlobals());

describe("the form Ask for a call", () => {
  it("has the age and the privacy page under the button", () => {
    const form = show();
    const note = form.querySelector("button ~ p")!;
    expect(note.textContent).toContain("16 or over");
    expect(note.textContent).toContain("Under 18");
    expect(note.querySelector("a")!.getAttribute("href")).toBe("/policies/privacy");
  });
  it("has a hidden box that a browser does not fill, and the server knows it", () => {
    const form = show();
    const trap = form.querySelector<HTMLInputElement>(".c-trap input")!;
    expect(trap.readOnly).toBe(true);
    expect(trap.name).toBe(TRAP);
    expect(trap.name).not.toMatch(/web|url|mail|name|phone|address|company/i);
    const typed = { name: "Riya", phone: "9876543210", how: "online" };
    expect(readCall({ ...typed, [trap.name]: "" })).not.toHaveProperty("input.suspicious");
    expect(readCall({ ...typed, [trap.name]: "x" })).toHaveProperty("input.suspicious", true);
  });
  it("shows WhatsApp and the phone as links when it did not send, and keeps what was typed", async () => {
    vi.resetModules();
    const form = show();
    form.querySelector<HTMLInputElement>("[name=name]")!.value = "Riya";
    const answer = vi.fn(async () => Response.json({ ok: false, away: true, error: CALL.tooMany }, { status: 429 }));
    vi.stubGlobal("fetch", answer);
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {} }));
    await import(/* @vite-ignore */ join(process.cwd(), "public/front/site.js"));
    form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    const note = form.querySelector<HTMLElement>("[data-note]")!;
    await vi.waitFor(() => expect(note.hidden).toBe(false));
    expect(note.textContent).toContain(CALL.tooMany);
    expect(note.querySelector<HTMLElement>("[data-ways]")!.hidden).toBe(false);
    expect([...note.querySelectorAll("a")].map((a) => a.getAttribute("href")!.split("?")[0])).toEqual(["https://wa.me/917877049920", "tel:+917877049920"]);
    expect(form.querySelector<HTMLInputElement>("[name=name]")!.value).toBe("Riya");
    expect(readFileSync("public/front/site.js", "utf8")).not.toContain('$("a", note)');
  });
});
