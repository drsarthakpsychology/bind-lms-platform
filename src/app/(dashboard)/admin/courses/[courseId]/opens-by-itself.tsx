"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { formatDueIST } from "@/lib/course/task-default";
import { btn } from "../../_v2/kit";
import { setLessonOpening } from "./actions";
import { WhenPicker } from "./when-picker";

/** One lecture opens by itself at a day and time. Opening or hiding it by hand takes the time away. */
export function OpensByItself({ lessonId, courseId, opensAt }: { lessonId: string; courseId: string; opensAt: string | null }) {
  const router = useRouter();
  const [at, setAt] = useState<string | null>(opensAt);
  const [kept, setKept] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const save = () => {
    if (!at || pending) return;
    setError(null);
    start(async () => {
      const r = await setLessonOpening(lessonId, courseId, at).catch(() => ({ error: "The time was not saved. Check your internet and press Set the time again." }));
      if (r.error) return setError(r.error);
      setKept(at);
      router.refresh();
    });
  };
  const now = kept ?? opensAt;
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="type-small font-semibold">Open it by itself</span>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <WhenPicker label="Day and time it opens, India time" value={at} onChange={setAt} />
        <button type="button" className={btn.quiet} onClick={save} disabled={!at || pending || at === now}>
          Set the time
        </button>
      </div>
      <p role="status" className="type-caption text-muted-foreground">
        {now ? `Opens ${formatDueIST(now)}. Until then students cannot watch it.` : "Students cannot watch it until then."}
      </p>
      {error ? (
        <p role="alert" className="type-caption font-semibold text-status-alert-fg">
          {error}
        </p>
      ) : null}
    </div>
  );
}
