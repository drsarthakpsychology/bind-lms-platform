/**
 * Reads an Excel file (.xlsx) on the phone: it is a zip with two small text files we need. No library for it is in the
 * app, and the students' names should not travel anywhere to be read.
 */
const u16 = (b: Uint8Array, i: number) => b[i]! | (b[i + 1]! << 8);
const u32 = (b: Uint8Array, i: number) => (u16(b, i) | (u16(b, i + 2) << 16)) >>> 0;

/* Deflate, the packing inside a zip (RFC 1951). */
const LEN = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const LEN_X = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DIST = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const DIST_X = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
const ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
type Tree = { count: Uint16Array; symbol: Uint16Array };
function tree(lengths: number[]): Tree {
  const count = new Uint16Array(16);
  lengths.forEach((l) => count[l]!++);
  count[0] = 0;
  const at = new Uint16Array(16);
  for (let i = 1; i < 16; i++) at[i] = at[i - 1]! + count[i - 1]!;
  const symbol = new Uint16Array(lengths.length);
  lengths.forEach((l, s) => {
    if (l) symbol[at[l]!++] = s;
  });
  return { count, symbol };
}
export function inflate(src: Uint8Array, size: number): Uint8Array {
  const out = new Uint8Array(size);
  let o = 0;
  let pos = 0;
  let hold = 0;
  let held = 0;
  const bits = (n: number) => {
    while (held < n) {
      if (pos >= src.length) throw new Error("cut off");
      hold |= src[pos++]! << held;
      held += 8;
    }
    const v = hold & ((1 << n) - 1);
    hold >>>= n;
    held -= n;
    return v;
  };
  const read = (t: Tree) => {
    let code = 0;
    let first = 0;
    let index = 0;
    for (let l = 1; l < 16; l++) {
      code |= bits(1);
      const n = t.count[l]!;
      if (code - n < first) return t.symbol[index + code - first]!;
      index += n;
      first = (first + n) << 1;
      code <<= 1;
    }
    throw new Error("not a zip");
  };
  for (let last = 0; !last; ) {
    last = bits(1);
    const kind = bits(2);
    if (kind === 0) {
      hold = held = 0;
      const n = u16(src, pos);
      pos += 4;
      out.set(src.subarray(pos, pos + n), o);
      pos += n;
      o += n;
      continue;
    }
    if (kind === 3) throw new Error("not a zip");
    let lit: Tree;
    let dist: Tree;
    if (kind === 1) {
      lit = tree(Array.from({ length: 288 }, (_, i) => (i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)));
      dist = tree(Array.from({ length: 30 }, () => 5));
    } else {
      const nl = bits(5) + 257;
      const nd = bits(5) + 1;
      const nc = bits(4) + 4;
      const c = new Array<number>(19).fill(0);
      for (let i = 0; i < nc; i++) c[ORDER[i]!] = bits(3);
      const codes = tree(c);
      const all: number[] = [];
      while (all.length < nl + nd) {
        const s = read(codes);
        if (s < 16) all.push(s);
        else {
          const v = s === 16 ? all[all.length - 1]! : 0;
          for (let n = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); n > 0; n--) all.push(v);
        }
      }
      lit = tree(all.slice(0, nl));
      dist = tree(all.slice(nl, nl + nd));
    }
    for (;;) {
      const s = read(lit);
      if (s === 256) break;
      if (s < 256) out[o++] = s;
      else {
        const l = LEN[s - 257]! + bits(LEN_X[s - 257]!);
        const d = read(dist);
        const back = DIST[d]! + bits(DIST_X[d]!);
        for (let i = 0; i < l; i++, o++) out[o] = out[o - back]!;
      }
    }
  }
  return out;
}
function utf8(b: Uint8Array): string {
  let s = "";
  for (let i = 0; i < b.length; ) {
    const c = b[i++]!;
    const n = c < 0x80 ? 0 : c < 0xe0 ? 1 : c < 0xf0 ? 2 : 3;
    let p = n ? c & (0x3f >> n) : c;
    for (let k = 0; k < n; k++) p = (p << 6) | (b[i++]! & 0x3f);
    s += String.fromCodePoint(p);
  }
  return s;
}
/** The files we ask for, out of the zip. At most 20 MB each, so a trick file cannot fill the phone. */
function unzip(b: Uint8Array, want: (name: string) => boolean): Record<string, string> {
  let end = b.length - 22;
  while (end >= 0 && u32(b, end) !== 0x06054b50) end--;
  if (end < 0) throw new Error("not a zip");
  const out: Record<string, string> = {};
  let at = u32(b, end + 16);
  for (let n = u16(b, end + 10); n > 0; n--) {
    const packed = u32(b, at + 20);
    const size = u32(b, at + 24);
    const nameLen = u16(b, at + 28);
    const name = utf8(b.subarray(at + 46, at + 46 + nameLen));
    const local = u32(b, at + 42);
    if (want(name) && size < 20_000_000) {
      const from = local + 30 + u16(b, local + 26) + u16(b, local + 28);
      const raw = b.subarray(from, from + packed);
      out[name] = utf8(u16(b, at + 10) === 0 ? raw : inflate(raw, size));
    }
    at += 46 + nameLen + u16(b, at + 30) + u16(b, at + 32);
  }
  return out;
}
const plain = (x: string) => x.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n))).replace(/&amp;/g, "&");
/** The first sheet as rows of words. */
export function xlsxRows(bytes: Uint8Array): string[][] {
  const f = unzip(bytes, (n) => n === "xl/sharedStrings.xml" || /^xl\/worksheets\/sheet\d+\.xml$/.test(n));
  const sheet = f[Object.keys(f).filter((n) => n.includes("worksheets")).sort((a, b) => Number(/\d+/.exec(a)![0]) - Number(/\d+/.exec(b)![0]))[0] ?? ""];
  if (!sheet) throw new Error("no sheet");
  const words = [...(f["xl/sharedStrings.xml"] ?? "").matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => [...m[1]!.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => plain(t[1]!)).join(""));
  return [...sheet.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].map((r) => {
    const row: string[] = [];
    for (const c of r[1]!.matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const col = [...(/r="([A-Z]+)/.exec(c[1]!)?.[1] ?? "A")].reduce((n, l) => n * 26 + l.charCodeAt(0) - 64, 0) - 1;
      const kind = /t="(\w+)"/.exec(c[1]!)?.[1];
      const body = c[2] ?? "";
      const v = plain(/<v>([\s\S]*?)<\/v>/.exec(body)?.[1] ?? "");
      const text = kind === "s" ? (words[Number(v)] ?? "") : kind === "inlineStr" ? plain(body) : /^\d+(\.\d+)?E\+?\d+$/i.test(v) ? String(Math.round(Number(v))) : v;
      while (row.length < col) row.push("");
      row[col] = text;
    }
    return row;
  });
}
