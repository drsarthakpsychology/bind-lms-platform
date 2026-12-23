"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Ask } from "../_v2/ask";
import { MoreMenu } from "../_v2/more-menu";
import { setAllStudentsStatus } from "./actions";
import { SaveError, SavedMark, useSaveState } from "@/components/ds/save";

/**
 * Pause or resume the whole student body at once: almost never needed, so
 * under three dots. Pausing needs the word PAUSE typed. A failure is said in
 * a plain line.
 */
export function BulkLockControls() {
  const router = useRouter();
  const save = useSaveState();
  const [doing, setDoing] = useState<"active" | "blocked" | null>(null);
  const [ask, setAsk] = useState<"active" | "blocked" | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function run(status: "active" | "blocked") {
    if (save.pending) return;
    setDoing(status);
    setDone(null);
    let updated = 0;
    const ok = await save.run(async () => {
      const res = await setAllStudentsStatus(status);
      updated = res.updated;
      return res;
    });
    setDoing(null);
    if (ok) {
      setDone(`${status === "blocked" ? "Paused" : "Can sign in again:"} ${updated}`);
      router.refresh();
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="type-small text-muted-foreground">Sign in for everyone</span>
      <MoreMenu
        label="Pause or resume everyone"
        disabled={save.pending}
        items={[
          { label: "Pause every student", meta: "You type PAUSE first.", danger: true, onSelect: () => setAsk("blocked") },
          { label: "Resume every student", meta: "Also the ones you paused by hand.", onSelect: () => setAsk("active") },
        ]}
      />
      <Ask
        open={ask !== null}
        title={ask === "blocked" ? "Pause EVERY student?" : "Let every student sign in again?"}
        body={ask === "blocked" ? "They are all signed out and cannot come in until you resume them." : "This includes students you paused one by one."}
        confirm={ask === "blocked" ? "Pause everyone" : "Resume everyone"}
        danger={ask === "blocked"}
        typed={ask === "blocked" ? "PAUSE" : undefined}
        onConfirm={() => {
          const a = ask;
          setAsk(null);
          if (a) void run(a);
        }}
        onClose={() => setAsk(null)}
      />
      {doing ? <span role="status" className="type-small">{doing === "blocked" ? "Pausing everyone" : "Resuming everyone"}</span> : null}
      {save.status === "saved" && done ? <SavedMark>{done}</SavedMark> : null}
      <SaveError message={save.error} />
    </div>
  );
}
