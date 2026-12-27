import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { makeTestDb } from "@/lib/app-api/test-db";
import { recentDbSize } from "./db-size";

const NOW = Date.parse("2026-12-28T10:00:00Z");
const ago = (hours: number) => new Date(NOW - hours * 3600_000).toISOString();
function run(rows: Record<string, unknown>[], missing: string[] = []) {
  const rpc = vi.fn(async () => ({ data: { db_size_bytes: 999 }, error: null }));
  const db = { ...makeTestDb({ infra_snapshots: rows }, missing), rpc };
  return recentDbSize(db as never, NOW).then((size) => ({ size, live: rpc.mock.calls.length }));
}

describe("database size for the Home warning", () => {
  it("is the newest snapshot, with no live measuring", async () => {
    expect(await run([{ snapshot: { db_size_bytes: 1 }, taken_at: ago(30) }, { snapshot: { db_size_bytes: 2 }, taken_at: ago(6) }])).toEqual({ size: 2, live: 0 });
  });
  it("is measured live when the newest is over 2 days old, empty, absent or cannot be read", async () => {
    expect(await run([{ snapshot: { db_size_bytes: 1 }, taken_at: ago(49) }])).toEqual({ size: 999, live: 1 });
    expect(await run([{ snapshot: {}, taken_at: ago(1) }])).toEqual({ size: 999, live: 1 });
    expect(await run([])).toEqual({ size: 999, live: 1 });
    expect(await run([], ["infra_snapshots"])).toEqual({ size: 999, live: 1 });
  });
});
