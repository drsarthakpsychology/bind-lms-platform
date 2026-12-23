"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock, Unlock } from "lucide-react";
import { setAllStudentsStatus } from "./actions";
import { Button } from "@/components/ui/button";
import { SaveError, SavedMark, useSaveState } from "@/components/ds/save";

/**
 * "Pause all / resume all" for the whole student body at once.
 * The tapped button answers at once; the other cannot be sent while it runs;
 * a failure is said in a plain line beside the buttons.
 */
export function BulkLockControls() {
  const router = useRouter();
  const save = useSaveState();
  const [doing, setDoing] = useState<"active" | "blocked" | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function run(status: "active" | "blocked") {
    if (save.pending) return;
    // This reaches every student in one press, and Resume also brings back the ones paused by hand: always ask.
    if (!window.confirm(status === "blocked" ? "Pause sign in for EVERY student? They are all signed out and cannot come in until you press Resume all." : "Let EVERY student sign in again? This includes students you paused one by one.")) return;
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
      <Button
        type="button"
        variant="secondary"
        size="xs"
        onClick={() => run("blocked")}
        aria-disabled={save.pending || undefined}
        title="Pause sign in for every student at once"
      >
        {doing === "blocked" ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <Lock className="size-3.5" aria-hidden />}
        Pause all
      </Button>
      <Button
        type="button"
        variant="outline"
        size="xs"
        onClick={() => run("active")}
        aria-disabled={save.pending || undefined}
        title="Restore access for every student"
      >
        {doing === "active" ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <Unlock className="size-3.5" aria-hidden />}
        Resume all
      </Button>
      {save.status === "saved" && done ? <SavedMark>{done}</SavedMark> : null}
      <SaveError message={save.error} />
    </div>
  );
}
