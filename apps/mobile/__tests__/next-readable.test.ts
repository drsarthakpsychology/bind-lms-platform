import { makeLook } from "@/next/kit/look";
import { wordStyle } from "@/next/kit/text";

const look = (dark: boolean, blind: boolean, width = 360, scale = 1) => makeLook({ width, height: 740, scale, dark, calm: true, weak: false, blind });

const light = (h: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [light(a), light(b)].sort((m, n) => n - m) as [number, number];
  return (x + 0.05) / (y + 0.05);
};

test("the switch for colour blind eyes really changes right to blue and wrong to orange", () => {
  for (const dark of [false, true]) {
    const plain = look(dark, false).c;
    const blind = look(dark, true).c;
    expect(blind.leaf).not.toBe(plain.leaf);
    expect(blind.brickword).not.toBe(plain.brickword);
    const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
    expect(rgb(blind.leaf)[2]).toBeGreaterThan(rgb(blind.leaf)[0]);
    expect(rgb(blind.brickword)[0]).toBeGreaterThan(rgb(blind.brickword)[2]);
  }
});

test("words can be read and edges can be seen, day and night, with and without that switch", () => {
  for (const dark of [false, true])
    for (const blind of [false, true]) {
      const { c } = look(dark, blind);
      for (const [word, back] of [[c.ink, c.page], [c.ink, c.card], [c.soft, c.page], [c.soft, c.card], [c.soft, c.rest], [c.word, c.card], [c.word, c.tint], [c.leaf, c.leafbg], [c.amber, c.amberbg], [c.brickword, c.brickbg], [c.brickword, c.card], ["#ffffff", c.brick], ["#ffffff", c.blue], ["#ffffff", c.deep], [c.onLime, c.lime]] as const) expect(contrast(word, back)).toBeGreaterThanOrEqual(4.5);
      for (const back of [c.card, c.page]) expect(contrast(c.edge, back)).toBeGreaterThanOrEqual(3);
    }
});

test("with very large text the title is not smaller than the small words under it", () => {
  const l = look(false, false, 320, 2);
  expect(wordStyle("h1", l, 288).fontSize!).toBeGreaterThan(27);
});
