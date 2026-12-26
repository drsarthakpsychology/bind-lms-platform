import { expect, it } from "vitest";
import { makeTestDb } from "@/lib/app-api/test-db";
import { readOnce } from "./read-once";

function world() {
  const base = makeTestDb({ a: [{ id: "1", n: 1 }, { id: "2", n: 2 }] });
  let asked = 0;
  return { base, asked: () => asked, db: readOnce({ from: (t: string) => (asked++, base.from(t)) }) };
}

it("asks once for the same rows, and gives each caller its own copies", async () => {
  const w = world();
  const [x, y] = await Promise.all([w.db.from("a").select("*").eq("id", "1"), w.db.from("a").select("*").eq("id", "1")]);
  expect(w.asked()).toBe(1);
  (x.data as { n: number }[])[0]!.n = 9;
  expect(y.data).toEqual([{ id: "1", n: 1 }]);
  await w.db.from("a").select("*").eq("id", "2").maybeSingle();
  expect(w.asked()).toBe(2);
});

it("a write goes through each time, and what follows is read again", async () => {
  const w = world();
  await w.db.from("a").select("*").eq("id", "1");
  await w.db.from("a").update({ n: 5 }).eq("id", "1").select("id");
  expect((await w.db.from("a").select("*").eq("id", "1")).data).toEqual([{ id: "1", n: 5 }]);
  expect(w.asked()).toBe(3);
});

it("a failed read is not kept", async () => {
  const w = world();
  w.base.missing.add("a");
  expect((await w.db.from("a").select("*")).error).toBeTruthy();
  w.base.missing.delete("a");
  expect((await w.db.from("a").select("*")).data).toHaveLength(2);
});
