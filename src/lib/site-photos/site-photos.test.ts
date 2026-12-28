import AdmZip from "adm-zip";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PHOTOS } from "@/components/front/photos";

const h = vi.hoisted(() => ({ me: null as null | { id: string; role: string; email: string }, db: null as unknown, tags: [] as string[], log: [] as { action: string; details?: unknown; targetId?: unknown }[] }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ updateTag: (t: string) => void h.tags.push(t), unstable_cache: (f: unknown) => f }));
vi.mock("@/lib/auth/guards", () => ({ requireSuperAdmin: async () => h.me }));
vi.mock("@/lib/rate-limit", () => ({ rateLimitWrite: async () => true }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db }));
vi.mock("@/lib/auth/audit", () => ({ auditQuietly: async (_: unknown, e: { action: string }) => (h.log.push(e), true) }));
vi.mock("@/lib/idempotency", () => ({ once: (_: unknown, run: () => unknown) => run() }));

import { finishHidingAction, hidePhotosAction, preparePhotosAction, showPhotoAction, unpackPhotosAction } from "./actions";
import { FILE_MAX, idOfFile, needs, OPEN_MAX, ZIP_MAX } from "./rules";
import { adminPhotos, sitePhotos } from "./server";
import { photoPlaces } from "./places";
import { openZip, pictureType } from "./unzip";
import { page } from "@/components/front/menu";
import { firstFacts } from "@/lib/front/facts";
import { FRONT_PAGES, pageHtml, type FrontPath } from "@/lib/front/pages";
import { homeHtml } from "@/lib/front/render";

const le = (n: number) => (Buffer.from([n & 255, (n >> 8) & 255, (n >> 16) & 255, n >>> 24]));
const chunk = (name: string, data: Buffer) => Buffer.concat([Buffer.from(name), le(data.length), data, Buffer.alloc(data.length % 2)]);
const riff = (...chunks: Buffer[]) => Buffer.concat([Buffer.from("RIFF"), le(chunks.reduce((n, c) => n + c.length, 4)), Buffer.from("WEBP"), ...chunks]);
const webp = (n = 40, fill = 1) => riff(chunk("VP8 ", Buffer.alloc(n, fill)));
const seg = (mark: number, data: string) => Buffer.concat([Buffer.from([0xff, mark, 0, data.length + 2]), Buffer.from(data, "latin1")]);
const scan = Buffer.concat([seg(0xda, "\0\0"), Buffer.from([1, 2, 0xff, 0, 3, 0xff, 0xd0, 4])]);
const END = Buffer.from([0xff, 0xd9]);
const START = Buffer.from([0xff, 0xd8]);
const jpg = Buffer.concat([START, seg(0xe0, "JFIF\0\x01"), scan, END]);
const zipOf = (files: Record<string, Buffer | string>) => {
  const z = new AdmZip();
  for (const [n, b] of Object.entries(files)) z.addFile(n, Buffer.from(b as string));
  return z.toBuffer();
};
const both = (id: string, fill = 1) => ({ [`${id}-s.webp`]: webp(40, fill), [`${id}-l.webp`]: webp(80, fill) });

type Row = { id: string; people: string[]; shown: boolean; hidden_at: string | null; hidden_by?: string | null; hidden_for: string[] };
/** The table and the two folders, in memory. */
function world(o: { rows?: Row[]; missing?: boolean } = {}) {
  const rows = new Map((o.rows ?? []).map((r) => [r.id, { ...r }]));
  const stores: Record<string, Map<string, Buffer>> = { "site-photos": new Map(), "site-photos-private": new Map() };
  const w = { rows, open: stores["site-photos"]!, shut: stores["site-photos-private"]!, moveFails: false, readFails: false, upload: null as null | ((path: string) => { message: string } | null), insertFails: false, beforeUpdate: null as null | (() => void), writes: 0 };
  const gone = { data: null, error: { code: "PGRST205", message: "not in the schema cache" } };
  const query = (act: (hit: Row[]) => void) => {
    const tests: ((r: Row) => boolean)[] = [];
    const q = {
      select: () => q, order: () => q, limit: () => q,
      eq: (c: keyof Row, v: unknown) => (tests.push((r) => r[c] === v), q),
      in: (c: keyof Row, v: unknown[]) => (tests.push((r) => v.includes(r[c])), q),
      then: (ok: (v: unknown) => unknown) => {
        if (o.missing) return Promise.resolve(gone).then(ok);
        if (w.readFails) return Promise.resolve({ data: null, error: { message: "no answer" } }).then(ok);
        const hit = [...rows.values()].filter((r) => tests.every((t) => t(r)));
        act(hit);
        return Promise.resolve({ data: hit.map((r) => ({ ...r })), error: null }).then(ok);
      },
    };
    return q;
  };
  h.db = {
    from: () => ({
      select: () => query(() => undefined),
      update: (v: Partial<Row>) => {
        if (v.shown) w.beforeUpdate?.();
        if ("shown" in v && (v.shown !== !v.hidden_at || v.shown !== !v.hidden_for?.length)) throw new Error("the table refuses this row");
        return query((hit) => hit.forEach((r) => (w.writes++, Object.assign(r, v))));
      },
      upsert: async (v: Row | Row[], how: { ignoreDuplicates?: boolean }) => {
        if (w.insertFails) return { error: { message: "not saved" } };
        for (const r of [v].flat()) if (!(how.ignoreDuplicates && rows.has(r.id))) rows.set(r.id, { ...{ shown: true, hidden_at: null, hidden_for: [] }, ...r });
        return { error: null };
      },
    }),
    storage: {
      from: (b: string) => {
        const s = stores[b]!;
        return {
          list: async (dir: string) => ({ data: [...s.keys()].filter((k) => (dir ? k.startsWith(`${dir}/`) : !k.includes("/"))).map((k) => ({ name: k.split("/").pop()!, created_at: new Date().toISOString() })), error: null }),
          upload: async (p: string, bytes: Buffer) => {
            const error = w.upload?.(p) ?? null;
            if (!error) s.set(p, bytes);
            return { error };
          },
          download: async (p: string) => (s.has(p) ? { data: new Blob([new Uint8Array(s.get(p)!)]), error: null } : { data: null, error: { message: "no" } }),
          remove: async (ps: string[]) => (ps.forEach((p) => s.delete(p)), { error: null }),
          move: async (a: string, z: string, { destinationBucket }: { destinationBucket: string }) => {
            const to = stores[destinationBucket]!;
            if (w.moveFails || !s.has(a) || to.has(z)) return { error: { message: "not moved" } };
            to.set(z, s.get(a)!);
            s.delete(a);
            return { error: null };
          },
          createSignedUploadUrl: async (path: string) => ({ data: { path, token: "t" }, error: null }),
          createSignedUrls: async (ps: string[]) => ({ data: ps.map((p) => ({ signedUrl: `signed:${p}` })), error: null }),
        };
      },
    },
  };
  return w;
}
const PATH = "inbox/00000000-0000-4000-8000-000000000000.zip";
async function send(w: ReturnType<typeof world>, files: Record<string, Buffer | string>) {
  w.shut.set(PATH, zipOf(files));
  return unpackPhotosAction(PATH);
}
const shownNow = async () => [...(await sitePhotos())!.have].sort();

beforeEach(() => {
  h.me = { id: "owner", role: "admin", email: "o@example.com" };
  h.tags = [];
  h.log = [];
  vi.unstubAllEnvs();
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://db.supabase.co");
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
});

describe("names", () => {
  it("every picture of the pages has a name the zip may use, others have not", () => {
    for (const id of [...Object.keys(PHOTOS), "share-home"]) for (const f of needs(id)) expect(idOfFile(f), f).toBe(id);
    for (const f of ["350.webp", "350-s.png", "../350-s.webp", "asha-s.webp", "share-home.webp", "350-S.webp", "350-s.webp.exe", ""]) expect(idOfFile(f), f).toBeNull();
  });
  it("the SQL file has the same limits and drops nothing", () => {
    const sql = readFileSync(join(process.cwd(), "supabase/migrations_pending/2026_12_28_site_photos.sql"), "utf8");
    for (const n of [FILE_MAX, ZIP_MAX]) expect(sql).toContain(String(n));
    expect(sql).not.toMatch(/\bdrop\b/i);
    expect(sql).toMatch(/enable row level security/);
  });
});

describe("the zip", () => {
  it("the example in docs is as we need it", () => {
    const z = openZip(zipOf({ "people.json": readFileSync(join(process.cwd(), "docs/website-people.example.json")) }));
    expect(z.people["426"]).toEqual(["S01", "S02"]);
  });
  it("opens pictures and codes, and passes over what a Mac adds", () => {
    const z = openZip(zipOf({ ...both("350"), "share-home.jpg": jpg, "people.json": '{"350":["T1","S07","S07"]}', "__MACOSX/._350-s.webp": "x", ".DS_Store": "x" }));
    expect(z.files.map((f) => f.name).sort()).toEqual(["350-l.webp", "350-s.webp", "share-home.jpg"]);
    expect(z.people).toEqual({ "350": ["S07", "T1"] });
  });
  it.each<[string, Record<string, Buffer | string>, RegExp]>([
    ["a folder", { "photos/350-s.webp": webp() }, /not in a folder/],
    ["an unknown name", { ...both("350"), "notes.txt": "x" }, /do not know the name of this file: notes\.txt/],
    ["a page behind a picture name", { "350-s.webp": "<html><script>" }, /not the picture its name says/],
    ["a jpeg named webp", { "350-s.webp": jpg }, /not the picture/],
    ["a picture above the limit", { "350-s.webp": webp(FILE_MAX) }, /too large/],
    ["a name in place of a code", { ...both("350"), "people.json": '{"350":["Asha Rao"]}' }, /never a name/],
    ["broken people.json", { "people.json": "{" }, /not as we need it/],
    ["nothing", {}, /empty|not a zip/],
  ])("refuses %s", (_, files, why) => expect(() => openZip(zipOf(files))).toThrow(why));
  it.each(["../", "..\\", "/ab"])("refuses a way out: %s", (way) => {
    // The library cleans names when it writes, so the bytes are changed by hand.
    const z = zipOf({ "abc350-s.webp": webp() });
    for (let i = z.indexOf("abc350"); i >= 0; i = z.indexOf("abc350")) z.write(way, i);
    expect(() => openZip(z)).toThrow(/not in a folder/);
  });
  it("refuses what is no zip, too much together, and a file that lies about its size", () => {
    expect(() => openZip(Buffer.from("hello"))).toThrow(/not a zip/);
    const many = Object.fromEntries(Array.from({ length: Math.ceil(OPEN_MAX / (FILE_MAX - 100)) + 1 }, (_, i) => [`${i + 1}-s.webp`, webp(FILE_MAX - 100, 0)]));
    const bomb = zipOf(many);
    expect(bomb.length).toBeLessThan(1_000_000);
    expect(() => openZip(bomb)).toThrow(/too large together/);
    // The list at the end of the zip says 30 bytes; 1 MB would come out.
    const lie = zipOf({ "350-s.webp": webp(1_000_000, 0) });
    const list = lie.lastIndexOf(Buffer.from([0x50, 0x4b, 1, 2]));
    lie.writeUInt32LE(30, list + 24);
    expect(() => openZip(lie)).toThrow(/damaged/);
  });
  it("knows a picture by its first bytes", () => expect([pictureType(webp()), pictureType(jpg), pictureType(Buffer.from("GIF89a-------"))]).toEqual(["image/webp", "image/jpeg", null]));
});

describe("rights", () => {
  it("nobody but a full admin gets anywhere", async () => {
    const w = world({ rows: [{ id: "350", people: [], shown: true, hidden_at: null, hidden_for: [] }] });
    h.me = null;
    for (const r of [await preparePhotosAction(10), await send(w, both("99")), await hidePhotosAction({ id: "350" }), await showPhotoAction({ id: "350", hiddenAt: "x" }), await finishHidingAction()]) expect(r).toMatchObject({ ok: false, code: "forbidden" });
    expect([w.writes, w.open.size, h.log.length]).toEqual([0, 0, 0]);
  });
  it("a path that is not ours and a zip that is too large are refused", async () => {
    world();
    for (const p of ["../x.zip", "hidden/350-s.webp", null, 5]) expect(await unpackPhotosAction(p)).toMatchObject({ ok: false });
    expect(await preparePhotosAction(ZIP_MAX + 1)).toMatchObject({ ok: false, code: "too_large" });
  });
});

describe("sending and hiding", () => {
  it("shows what is whole, says what is missing, and removes the zip", async () => {
    const w = world();
    const r = await send(w, { ...both("350"), "99-s.webp": webp(), "share-home.jpg": jpg, "people.json": '{"350":["S07"],"share-home":[]}' });
    expect(r).toMatchObject({ ok: true, data: { said: { pictures: 3, hidden: [], unnamed: ["99", "share-home"] } } });
    expect(await shownNow()).toEqual(["350", "share-home"]);
    if (r.ok) {
      expect(r.data.now.missing.find((m) => m.id === "99")).toEqual({ id: "99", on: ["In class"] });
      expect(r.data.now.missing.some((m) => m.id === "350")).toBe(false);
      expect(r.data.now.photos.find((p) => p.id === "350")).toMatchObject({ on: ["Home"] });
      expect(r.data.now.wanted).toBeGreaterThan(r.data.now.missing.length);
    }
    expect(w.shut.size).toBe(0);
    expect(h.tags).toContain("site-photos");
    expect(await unpackPhotosAction(PATH)).toMatchObject({ ok: false, error: expect.stringContaining("did not arrive") });
  });
  it("one wrong file: nothing is changed", async () => {
    const w = world();
    expect(await send(w, { ...both("350"), "x.txt": "x" })).toMatchObject({ ok: false });
    expect([w.open.size, w.rows.size, w.shut.size]).toEqual([0, 0, 0]);
  });
  it("a hidden person leaves every page and the public folder, also groups, and stays out of a later zip", async () => {
    const w = world();
    await send(w, { ...both("350"), ...both("99"), ...both("16"), "people.json": '{"350":["S07"],"99":["S08"],"16":["S07","S08"]}' });
    expect(await hidePhotosAction({ id: "350", person: "S08" })).toMatchObject({ ok: false, code: "not_found" });
    for (let twice = 0; twice < 2; twice++) expect(await hidePhotosAction({ id: "350", person: "S07" })).toMatchObject({ ok: true, data: { count: 2 } });
    expect(await shownNow()).toEqual(["99"]);
    expect([...w.open.keys()].sort()).toEqual(["99-l.webp", "99-s.webp"]);
    expect(w.shut.has("hidden/16-l.webp")).toBe(true);
    // Logged once, with numbers of pictures only.
    expect(h.log.filter((l) => l.action === "site_photo.hidden")).toHaveLength(1);
    expect(JSON.stringify(h.log)).not.toContain("S07");
    const again = await send(w, { ...both("350", 9), ...both("702"), "people.json": '{"702":["S07"]}' });
    expect(again).toMatchObject({ ok: true, data: { said: { hidden: ["702"] } } });
    expect(await shownNow()).toEqual(["99"]);
    expect([...w.open.keys()].some((f) => /^(350|702|16)-/.test(f))).toBe(false);
  });
  it("comes back with its files; two presses and an old screen are safe", async () => {
    const w = world();
    await send(w, { ...both("350"), "people.json": '{"350":["S07"]}' });
    await hidePhotosAction({ id: "350" });
    const hiddenAt = w.rows.get("350")!.hidden_at!;
    expect(await showPhotoAction({ id: "350", hiddenAt: "2020-01-01" })).toMatchObject({ ok: false, code: "conflict" });
    const two = await Promise.all([showPhotoAction({ id: "350", hiddenAt }), showPhotoAction({ id: "350", hiddenAt })]);
    expect(two.every((r) => r.ok)).toBe(true);
    expect(await shownNow()).toEqual(["350"]);
    expect([w.open.size, w.shut.size]).toEqual([2, 0]);
  });
  it("hidden again while it was coming back: it stays hidden", async () => {
    const w = world();
    await send(w, { ...both("350"), "people.json": "{}" });
    await hidePhotosAction({ id: "350" });
    w.beforeUpdate = () => void (w.rows.get("350")!.hidden_at = "later", w.beforeUpdate = null);
    expect(await showPhotoAction({ id: "350", hiddenAt: w.rows.get("350")!.hidden_at! })).toMatchObject({ ok: false, code: "conflict" });
    expect([await shownNow(), w.open.size]).toEqual([[], 0]);
  });
  it("files that cannot be moved: gone from the pages at once, and said until it is finished", async () => {
    const w = world();
    await send(w, { ...both("350"), "people.json": "{}" });
    w.moveFails = true;
    h.tags = [];
    expect(await hidePhotosAction({ id: "350" })).toMatchObject({ ok: false, error: expect.stringContaining("Finish hiding") });
    expect([await shownNow(), h.tags, (await adminPhotos()).loose]).toEqual([[], ["site-photos"], ["350"]]);
    w.moveFails = false;
    expect(await finishHidingAction()).toMatchObject({ ok: true, data: { loose: [] } });
    expect(w.open.size).toBe(0);
  });
});

describe("people", () => {
  const three = { ...both("99"), ...both("426"), ...both("412"), "people.json": '{"99":["S07"],"426":["S07","S08"],"412":["S07"]}' };
  const at = (w: ReturnType<typeof world>, id: string) => w.rows.get(id)!.hidden_at!;
  it("everybody of a person comes back, but not what was hidden by itself or for somebody else", async () => {
    const w = world();
    await send(w, three);
    await hidePhotosAction({ id: "412" });
    await hidePhotosAction({ id: "99", person: "S07" });
    await hidePhotosAction({ id: "426", person: "S08" });
    expect(await shownNow()).toEqual([]);
    expect(await showPhotoAction({ id: "99", person: "S07", hiddenAt: at(w, "99") })).toMatchObject({ ok: true, data: { count: 1 } });
    expect(await shownNow()).toEqual(["99"]);
    expect([w.rows.get("412")!.hidden_for, w.rows.get("426")!.hidden_for]).toEqual([["only"], ["S08"]]);
    expect([...w.open.keys()].sort()).toEqual(["99-l.webp", "99-s.webp"]);
    expect(await showPhotoAction({ id: "426", person: "S08", hiddenAt: at(w, "426") })).toMatchObject({ ok: true, data: { count: 1 } });
    expect(await showPhotoAction({ id: "412", hiddenAt: at(w, "412") })).toMatchObject({ ok: true, data: { count: 1 } });
    expect(await shownNow()).toEqual(["412", "426", "99"]);
  });
  it("one hidden picture does not hide the person in a later zip", async () => {
    const w = world();
    await send(w, { ...both("99"), "people.json": '{"99":["S07"]}' });
    await hidePhotosAction({ id: "99" });
    expect(await send(w, { ...both("426"), "people.json": '{"426":["S07"]}' })).toMatchObject({ ok: true, data: { said: { hidden: [] } } });
    expect(await shownNow()).toEqual(["426"]);
  });
  it("the preview of a shared link goes and comes with the ward door it is made of", async () => {
    const w = world();
    await send(w, { ...both("350"), "share-home.jpg": jpg });
    expect(await hidePhotosAction({ id: "350" })).toMatchObject({ ok: true, data: { count: 2 } });
    expect(w.open.size).toBe(0);
    expect(await showPhotoAction({ id: "350", hiddenAt: at(w, "350") })).toMatchObject({ ok: true, data: { count: 2 } });
    expect(await shownNow()).toEqual(["350", "share-home"]);
  });
  it("the middle file counts only when it was sent", async () => {
    const w = world();
    await send(w, { ...both("511"), "511-m.webp": webp(), ...both("668") });
    expect(await shownNow()).toEqual(["511", "511-m", "668"]);
  });
});

describe("when something fails", () => {
  it("a list that cannot be read shows no picture, never one from before", async () => {
    const w = world();
    await send(w, { ...both("350"), ...both("99") });
    expect(await shownNow()).toEqual(["350", "99"]);
    await hidePhotosAction({ id: "350" });
    w.readFails = true;
    expect(await sitePhotos()).toEqual({ base: "https://db.supabase.co/storage/v1/object/public/site-photos", have: [] });
  });
  it("an upload fails while somebody hides: the hidden one still leaves the public folder, and the first error is said", async () => {
    const w = world();
    await send(w, { ...both("99"), "people.json": '{"99":["S07"]}' });
    w.upload = (p) => {
      Object.assign(w.rows.get("99")!, { shown: false, hidden_at: "t", hidden_for: ["only"] });
      return p === "99-s.webp" ? { message: "full" } : null;
    };
    expect(await send(w, both("99", 5))).toMatchObject({ ok: false, error: expect.stringContaining("Try again") });
    expect(w.open.size).toBe(0);
    expect(w.shut.has("hidden/99-l.webp")).toBe(true);
  });
  it("a row that cannot be saved: no file becomes public, and what is hidden is still put away", async () => {
    const w = world({ rows: [{ id: "99", people: [], shown: false, hidden_at: "t", hidden_for: ["only"] }] });
    w.open.set("99-s.webp", webp());
    w.insertFails = true;
    expect(await send(w, both("350"))).toMatchObject({ ok: false });
    expect([...w.open.keys()]).toEqual([]);
  });
  it("every public file has its row before it arrives", async () => {
    const w = world();
    const without: string[] = [];
    w.upload = (p) => (w.rows.has(idOfFile(p)!) || without.push(p), null);
    await send(w, { ...both("350"), ...both("99"), "share-home.jpg": jpg });
    expect([without, w.open.size]).toEqual([[], 5]);
  });
  it("a middle size of the picture before goes, shown or hidden", async () => {
    const w = world();
    await send(w, { ...both("511"), "511-m.webp": webp(), ...both("668"), "668-m.webp": webp() });
    await hidePhotosAction({ id: "668" });
    await send(w, { ...both("511", 3), ...both("668", 3) });
    expect(await shownNow()).toEqual(["511"]);
    expect([...w.open.keys(), ...w.shut.keys()].filter((f) => f.includes("-m."))).toEqual([]);
  });
  it("the ward door comes in hidden because of a person: the preview of shared links too", async () => {
    const w = world();
    await send(w, { ...both("99"), "share-home.jpg": jpg, ...both("350"), "people.json": '{"99":["S07"]}' });
    await hidePhotosAction({ id: "99", person: "S07" });
    expect(await send(w, { ...both("350"), "people.json": '{"350":["S07"]}' })).toMatchObject({ ok: true, data: { said: { hidden: ["350", "share-home"] } } });
    expect(w.open.size).toBe(0);
    const n = world();
    await send(n, { ...both("99"), "people.json": '{"99":["S07"]}' });
    await hidePhotosAction({ id: "99", person: "S07" });
    await send(n, { ...both("350"), "share-home.jpg": jpg, "people.json": '{"350":["S07"],"share-home":[]}' });
    expect([await shownNow(), n.open.size]).toEqual([[], 0]);
  });
});

describe("what a camera writes into a file", () => {
  it("is taken out of a webp, the picture and its colours stay", () => {
    const x = chunk("VP8X", Buffer.from([0x2c, 0, 0, 0, 1, 0, 0, 1, 0, 0]));
    const keep = [chunk("ICCP", Buffer.from("colours")), chunk("VP8 ", Buffer.from("picture"))];
    const b = riff(x, ...keep, chunk("EXIF", Buffer.from("GPS here")), chunk("XMP ", Buffer.from("name")));
    const clean = openZip(zipOf({ "350-s.webp": Buffer.concat([b, Buffer.from("behind the end")]) })).files[0]!.bytes;
    const y = Buffer.from(x);
    y[8] = 0x20;
    expect(clean.equals(riff(y, ...keep))).toBe(true);
  });
  it("is taken out of a jpeg", () => {
    const icc = seg(0xe2, "ICC_PROFILE\0\x01\x01x");
    const b = Buffer.concat([START, seg(0xe0, "JFIF\0\x01"), seg(0xe1, "Exif\0\0GPS"), icc, seg(0xe2, "MPF\0x"), seg(0xed, "Photoshop"), seg(0xfe, "note"), scan, END, Buffer.from("film")]);
    expect(openZip(zipOf({ "share-home.jpg": b })).files[0]!.bytes.equals(Buffer.concat([START, seg(0xe0, "JFIF\0\x01"), icc, scan, END]))).toBe(true);
  });
  it("a picture that stops half way is refused", () => {
    for (const [n, b] of [["350-s.webp", webp().subarray(0, 40)], ["share-home.jpg", jpg.subarray(0, -2)], ["99-s.webp", riff(chunk("ANMF", Buffer.alloc(20)))]] as const) expect(() => openZip(zipOf({ [n]: b }))).toThrow(/damaged/);
  });
});

describe("where a picture stands", () => {
  it("is asked of the pages: exactly what they draw", async () => {
    const all = Object.keys(PHOTOS);
    const place = { base: "https://x.example", have: all };
    const drawn = new Map<string, Set<string>>();
    const look = (name: string, html: string) => {
      for (const m of html.matchAll(/x\.example\/([\w-]+)-l\.webp/g)) drawn.set(m[1]!, (drawn.get(m[1]!) ?? new Set()).add(name));
    };
    const facts = firstFacts(Date.now());
    look("Home", await homeHtml("/new-home", facts, undefined, undefined, place));
    for (const p of Object.keys(FRONT_PAGES) as FrontPath[]) look(page(p)?.word ?? (FRONT_PAGES[p] as { word?: string }).word!, await pageHtml(p, facts, undefined, false, place));
    expect(Object.fromEntries([...photoPlaces()].map(([id, on]) => [id, [...on].sort()]))).toEqual(Object.fromEntries([...drawn].map(([id, on]) => [id, [...on].sort()])));
  });
});

describe("before the database step", () => {
  it("no pictures, no error, and a clear state", async () => {
    world({ missing: true });
    expect(await shownNow()).toEqual([]);
    expect(await adminPhotos()).toMatchObject({ ready: false, photos: [] });
    expect(await preparePhotosAction(10)).toMatchObject({ ok: false, code: "unavailable" });
  });
  it("the emergency switch and the folder on this computer come first", async () => {
    world();
    vi.stubEnv("FRONT_PHOTOS", "none");
    expect(await sitePhotos()).toBeUndefined();
    vi.stubEnv("FRONT_PHOTOS", undefined);
    vi.stubEnv("FRONT_PHOTOS_HERE", "350");
    expect(await sitePhotos()).toBeUndefined();
  });
});
