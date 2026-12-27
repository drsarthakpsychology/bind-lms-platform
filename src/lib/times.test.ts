import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { hoursWords, momentWords, rangeWords, timeWords } from "./times";

it("writes a time as people say it", () => {
  expect(["19:00", "19:30:00", "00:05", "12:00", "08:00", "soon"].map(timeWords)).toEqual(["7 pm", "7:30 pm", "12:05 am", "12 pm", "8 am", "soon"]);
  expect(rangeWords("17:00", "19:00")).toBe("5 to 7 pm");
  expect(rangeWords("11:00", "13:30")).toBe("11 am to 1:30 pm");
  expect(momentWords("2027-01-05T10:45:00Z")).toBe("4:15 pm");
  expect(momentWords(null)).toBe("");
});

it("a long span of a batch says only when it begins", () => {
  expect(hoursWords("08:00", "17:00")).toBe("from 8 am");
  expect(hoursWords("11:00", "14:00")).toBe("11 am to 2 pm");
});

it("is the same file in the app", () => {
  expect(readFileSync("apps/mobile/src/lib/times.ts", "utf8")).toBe(readFileSync("src/lib/times.ts", "utf8"));
});
