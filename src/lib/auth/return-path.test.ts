import { describe, expect, it } from "vitest";
import { loginHref, returnPath } from "./return-path";

describe("coming back after signing in", () => {
  it("keeps a page of this site, with its query", () => {
    expect(returnPath("/study/notes/x?q=1")).toBe("/study/notes/x?q=1");
    expect(loginHref("/study/m1?s=2")).toBe("/login?next=%2Fstudy%2Fm1%3Fs%3D2");
  });
  it("never leaves the site or loops through sign-in", () => {
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil", "/login?next=/x", "/setup?t=1", "/api/x", "/", "", null]) expect(returnPath(bad)).toBeNull();
    expect(loginHref("//evil.example")).toBe("/login");
  });
});
