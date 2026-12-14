import { describe, expect, it } from "vitest";
import { reportTitle } from "./report-title";

describe("report notice line", () => {
  it("tells doubts, answers and wall posts apart, and reads rows from before the SQL", () => {
    expect(reportTitle({ doubt_id: "d", doubt_reply_id: "r" })).toBe("An answer was reported");
    expect(reportTitle({ doubt_id: "d", doubt_reply_id: null })).toBe("A doubt was reported");
    expect(reportTitle({ doubt_id: null })).toBe("A post was reported");
    expect(reportTitle({})).toBe("A post was reported");
  });
});
