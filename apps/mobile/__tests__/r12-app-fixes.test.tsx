import { MEDICINES_WEB } from "@/library/list";
import { nativeFor } from "@/nav/targets";

describe("Old cases open the app's own screen", () => {
  it("from the website link the server sends", () => {
    expect(nativeFor("/practice/daily?investigate=1")).toBe("/case/investigate");
  });
});

describe("the medicine list's fallback link", () => {
  it("points at the medicines page the website has", () => {
    expect(MEDICINES_WEB).toBe("/practice/medicines");
  });
});
