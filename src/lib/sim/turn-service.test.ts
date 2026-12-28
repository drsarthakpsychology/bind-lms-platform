import { expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { FIXTURE_CASE } from "./fixture-case";
import { PAUSE_START } from "./student-risk";
import { runSessionTurn } from "./turn-service";

it("voice: a student about themselves hears the help lines, and nothing is saved", async () => {
  const insert = vi.fn();
  const supabase = {
    from(table: string) {
      const q = {
        select: () => q, eq: () => q, order: () => q, limit: () => q, insert,
        maybeSingle: async () => ({ data: table === "sim_sessions" ? { id: "s", case_id: "c", status: "active", seed: null } : table === "sim_cases" ? { case_data: FIXTURE_CASE } : null }),
      };
      return q;
    },
  } as unknown as SupabaseClient;
  const r = await runSessionTurn({ supabase, sessionId: "s", userId: "u", message: "I want to end my life" });
  expect(r.paused).toBe(true);
  expect(r.reply.startsWith(PAUSE_START)).toBe(true);
  expect(r.reply).toMatch(/14416.*112/);
  expect(insert).not.toHaveBeenCalled();
});
