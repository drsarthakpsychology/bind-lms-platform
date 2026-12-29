import { describe, expect, it } from "vitest";
import { bookableDates, formatTime, isSunday, istDate, slotKey, SLOT_TIMES } from "./slots";

describe("call-booking slots", () => {
  it("offers four India-time slots a day", () => {
    expect(SLOT_TIMES).toEqual(["10:00", "11:30", "16:00", "17:30"]);
  });

  it("bookableDates skips Sundays and starts tomorrow", () => {
    // 2026-12-29 is a Tuesday.
    const dates = bookableDates("2026-12-29", 7);
    expect(dates).not.toContain("2026-12-29"); // today
    expect(dates[0]).toBe("2026-12-30"); // tomorrow
    expect(dates.some(isSunday)).toBe(false);
    expect(dates).toHaveLength(7);
  });

  it("formats a 24h slot into 12h with am and pm", () => {
    expect(formatTime("10:00")).toBe("10:00 am");
    expect(formatTime("17:30")).toBe("5:30 pm");
    expect(formatTime("12:00")).toBe("12:00 pm");
  });

  it("slotKey joins date and time", () => {
    expect(slotKey("2026-12-30", "10:00")).toBe("2026-12-30|10:00");
  });

  it("istDate is a YYYY-MM-DD string", () => {
    expect(istDate(new Date("2026-12-29T00:00:00.000Z"))).toBe("2026-12-29");
  });
});
