"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Status, btn } from "../../_v2/kit";
import { decideLectureVideo } from "./actions";

/** As src/lib/media/lecture-prep.ts answers it. */
export type PrepState = { kind: "new" | "next"; ready: boolean; late: boolean; failed: boolean };

/** One line about a video on its way, and what he can decide once it is ready, failed or takes too long. */
export function PrepLine({ lessonId, courseId, prep, open, canWrite }: { lessonId: string; courseId: string; prep: PrepState; open: boolean; canWrite: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [retried, setRetried] = useState(false);
  const [pending, start] = useTransition();
  const go = (what: Parameters<typeof decideLectureVideo>[2]) => {
    if (pending) return;
    setError(null);
    start(async () => {
      const r = await decideLectureVideo(lessonId, courseId, what).catch(() => ({ error: "That did not work. Check your internet and try again." }));
      if (r.error) return setError(r.error);
      setRetried(what === "retry");
      router.refresh();
    });
  };
  const next = prep.kind === "next";
  const decide = canWrite && !retried && (prep.ready || prep.late);
  const words = prep.ready
    ? "The new video is ready. It changes by itself soon."
    : prep.failed && !retried
      ? `${next ? "The new video" : "The video"} could not be prepared.${next ? " Students keep the old one." : ""}`
      : prep.late && !retried
        ? `${next ? "The new video" : "The video"} takes longer than expected.${next ? " Students keep the old one." : ""}`
        : next
          ? "The new video is being prepared, ready in some hours. Until then the old one stays."
          : "Being prepared, ready in some hours";
  const now = next ? "Use the new video" : open ? null : "Open anyway";
  return (
    <div className="flex min-w-0 flex-col gap-2 pb-3 lg:pl-12">
      <Status tone={prep.ready ? "ok" : prep.late && !retried ? "warn" : "info"}>{words}</Status>
      {decide ? (
        <>
          <div className="flex min-w-0 flex-wrap gap-2">
            {now ? (
              <button type="button" className={btn.quiet} disabled={pending} onClick={() => go(next ? "use" : "open")}>
                {now}
              </button>
            ) : null}
            {prep.late && !prep.ready ? (
              <button type="button" className={btn.quiet} disabled={pending} onClick={() => go("retry")}>
                Try preparing again
              </button>
            ) : null}
            {next ? (
              <button type="button" className={btn.quiet} disabled={pending} onClick={() => go("keep")}>
                Keep the old video
              </button>
            ) : null}
          </div>
          {now && !prep.ready ? <p className="type-caption text-muted-foreground">{`${now}: it plays in one quality. That can be slow on weak internet, and some phones may not play it.`}</p> : null}
        </>
      ) : null}
      {error ? (
        <p role="alert" className="type-caption font-semibold text-status-alert-fg">
          {error}
        </p>
      ) : null}
    </div>
  );
}
