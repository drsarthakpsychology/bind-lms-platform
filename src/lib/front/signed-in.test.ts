import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** The first lines of the homepage's own script, run in a small browser: who leaves, who stays, and never round and round. */
const page = readFileSync("public/front/site.js", "utf8");
const lines = page.slice(page.indexOf("if (root.dataset.live)"), page.indexOf("/* ------------------------------------------------------- the fee helper */"));
const run = new Function("root", "doc", "location", "history", "sessionStorage", lines);
const LOGIN = "a=1; sb-abc-auth-token.0=base64-x; sb-abc-auth-token.1=y";

/** Opens "/" and follows every hop. `ok`: what /go/home finds. */
function visit(cookie: string, ok: boolean, start = "/", live = "1") {
  const seen = [start];
  let at = start;
  while (at.startsWith("/") && !at.startsWith("/dashboard") && seen.length < 12) {
    const [path, hash] = at.split("#");
    let next: string | null = null;
    const location = { pathname: path, search: "", hash: hash ? `#${hash}` : "", replace: (to: string) => void (next = to) };
    const history = { replaceState: (_: unknown, __: string, to: string) => void seen.push(`shown as ${to}`) };
    const closed = new Proxy({}, { get: () => { throw new Error("storage is closed"); } });
    run({ dataset: { live, path } }, { cookie }, location, history, closed);
    if (!next) break;
    at = next === "/go/home" ? (ok ? "/dashboard" : "/#visitor") : next;
    seen.push(at);
  }
  return seen;
}

describe("a signed-in student on the homepage", () => {
  it("leaves for the start page, every time in the same tab", () => {
    for (let i = 0; i < 3; i++) expect(visit(LOGIN, true)).toEqual(["/", "/dashboard"]);
    expect(visit("sb-abc-auth-token=base64-x", true)).toEqual(["/", "/dashboard"]);
    expect(visit(LOGIN, true, "/#fees")).toEqual(["/#fees", "/dashboard"]);
  });
  it("an ended sign-in ends on the homepage after one hop, also with closed storage", () => {
    expect(visit(LOGIN, false)).toEqual(["/", "/#visitor", "shown as /"]);
  });
  it("every other public page opens as asked", () => {
    for (const p of ["/parents", "/free", "/fees", "/certificate", "/questions", "/psychology-internship", "/waitlist"]) expect(visit(LOGIN, true, p)).toEqual([p]);
  });
  it("a visitor, a half-made sign-in and the trial address stay", () => {
    expect(visit("a=1", false)).toEqual(["/"]);
    expect(visit("sb-abc-auth-token-code-verifier=x", false)).toEqual(["/"]);
    expect(visit(LOGIN, true, "/new-home", "")).toEqual(["/new-home"]);
  });
});
