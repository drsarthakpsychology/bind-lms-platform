import type { TodayDecideBody, TodayDecideResult } from "@/api/contract-today";
import { ApiFailure } from "@/api/errors";
import { api } from "@/auth";
import { cannotUndo, holdQuery, later, type Later } from "./undo";

/**
 * A decision about a student through the one door that holds the notice (POST /admin/today/decide): saved at once, told
 * after the ten seconds, also when the app is closed in between. Undo takes it back and nobody hears of it.
 */
export async function decideHeld(body: TodayDecideBody): Promise<{ result: TodayDecideResult; undo?: () => Promise<unknown> }> {
  const result = await api.post<TodayDecideResult>("/admin/today/decide", body, holdQuery());
  const id = result?.undo?.id;
  return { result, undo: id ? () => api.post("/admin/today/undo", { id }) : undefined };
}

export function laterHeld(o: Omit<Later, "run" | "undo" | "keep" | "queued" | "local">, body: TodayDecideBody): number {
  let back: (() => Promise<unknown>) | undefined;
  const id = later({
    ...o,
    run: async () => {
      const r = await decideHeld(body);
      back = r.undo;
      // Told at once, or no exact way back: no Undo that would only fail.
      if (!back) cannotUndo(id);
      return r.result;
    },
    undo: async () => {
      if (!back) throw new ApiFailure("conflict", "They were told already.", 409);
      await back();
    },
  });
  return id;
}
