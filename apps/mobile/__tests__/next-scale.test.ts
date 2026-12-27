import { columnsFor } from "@/next/kit/layout";
import { fitOf, makeLook } from "@/next/kit/look";
import { hugeSize, wordStyle } from "@/next/kit/text";

const look = (width: number, scale: number, height = 740) => makeLook({ width, height, scale, dark: false, calm: true, weak: false });

test("words grow fully, titles little, and a title keeps to its share of the width", () => {
  const a = look(360, 1);
  const b = look(360, 1.6);
  expect(wordStyle("body", b, 300).fontSize! / wordStyle("body", a, 300).fontSize!).toBeCloseTo(1.6);
  expect(wordStyle("h1", b, 300).fontSize! / wordStyle("h1", a, 300).fontSize!).toBeLessThan(1.05);
  expect(look(360, 9).scale).toBe(2);
});

test("the borders of the model: 21 and 17 times the text", () => {
  expect(fitOf(360, 16)).toBe("wide");
  expect(fitOf(360, 20)).toBe("snug");
  expect(fitOf(360, 26)).toBe("tight");
  expect(fitOf(412, 16 * 1.3)).toBe("snug");
});

test("the huge thing always fits its place", () => {
  for (const w of [320, 360, 412, 430])
    for (const s of [1, 1.3, 1.6, 2]) {
      const l = look(w, s);
      const room = w - 32 - 30 - 32;
      // The real widths of the letters in VArchivo-Number, for a size of 1.
      expect(hugeSize("00:00", l, room) * 1.998).toBeLessThanOrEqual(room);
      expect(hugeSize("Wednesday", l, room) * 4.153).toBeLessThanOrEqual(room);
      expect(hugeSize("Free", l, room)).toBeLessThan(l.height * 0.2);
    }
});

test("side by side, or one below another, never one left alone in a second row", () => {
  expect(columnsFor(2, 328, 7.4, 16, 8)).toBe(2);
  expect(columnsFor(2, 328, 14, 26, 8)).toBe(1);
  expect(columnsFor(3, 328, 7.4, 16, 8)).toBe(1);
  expect(columnsFor(4, 328, 7.4, 16, 8)).toBe(2);
  expect(columnsFor(3, 328, 6, 16, 6)).toBe(3);
});
