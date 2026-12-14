import { describe, expect, it } from "vitest";
import { parseEmails } from "./invite-emails";

describe("parseEmails", () => {
  it("splits on lines, commas, spaces and semicolons; ignores case, spaces and duplicates", () => {
    expect(parseEmails([" A@x.com,b@x.com;c@x.com\nA@X.COM\r\n\n d@x.com\te@x.com ", "<f@x.com>, 'g@x.com'."])).toEqual(["a@x.com", "b@x.com", "c@x.com", "d@x.com", "e@x.com", "f@x.com", "g@x.com"]);
  });
  it("leaves out names pasted with the email and empty input", () => {
    expect(parseEmails(["Asha Rao <asha@x.com>", "", "  "])).toEqual(["asha@x.com"]);
    expect(parseEmails([])).toEqual([]);
  });
});
