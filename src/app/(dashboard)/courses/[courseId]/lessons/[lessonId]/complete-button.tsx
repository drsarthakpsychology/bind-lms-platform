"use client";

import { useTransition } from "react";
import { unstable_isUnrecognizedActionError, unstable_rethrow, useRouter } from "next/navigation";
import { toast } from "sonner";
import { flushSaves, queueSave } from "@/lib/save/client";
import { ArrowRight } from "lucide-react";
import { completeAndAdvance } from "./actions";
import { haptic } from "@/lib/haptics";
import { Button } from "@/components/ui/button";
import { useUiV2 } from "@/components/ds/v2";

/**
 * Where a Server Action's redirect() goes, or null when `e` is not a redirect.
 * Next rejects the call with digest "NEXT_REDIRECT;<type>;<address>;<status>;".
 */
export function redirectTarget(e: unknown): string | null {
  const digest = (e as { digest?: unknown } | null)?.digest;
  if (typeof digest !== "string" || !digest.startsWith("NEXT_REDIRECT;")) return null;
  return digest.split(";").slice(2, -2).join(";");
}

/**
 * Client wrapper for the single forward action on a lesson.
 *
 * Three states, one button:
 *   - Mid-course          → "Next lesson": advance, no toast.
 *   - Final, not complete → "Finish course": a success toast once it is saved
 *     (or kept to send later), as the redirect lands on the dashboard.
 *   - Final, already done → "Back to my courses": secondary variant; nothing
 *     to mark complete, just a link back.
 *
 * Completing the final lesson always calls completeAndAdvance, which marks the
 * lesson complete server-side before redirecting to the dashboard.
 */
export function CompleteButton({
  lessonId,
  courseId,
  continueTarget,
  label,
  isFinalLesson,
  alreadyComplete,
}: {
  lessonId: string;
  courseId: string;
  continueTarget: string;
  label: string;
  isFinalLesson: boolean;
  alreadyComplete?: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  // New design: Next (pinned low) is the lime action; this sits quietly under the title.
  const v2 = useUiV2();

  /** The course is finished: said only once the save is in, or kept to send. */
  function celebrate() {
    if (!isFinalLesson || alreadyComplete) return false;
    haptic("success");
    toast.success("Course complete! 🎉", {
      description: "Great work. You finished the course.",
    });
    return true;
  }

  /** The direct save failed: keep it in the save outbox (it retries) and move on. */
  function queueAndGo(hard: boolean) {
    if (!queueSave("complete", lessonId, { lessonId })) {
      toast.error("Couldn't save. Check your connection and try again.");
      return;
    }
    void flushSaves();
    const said = celebrate();
    // No internet: the next page cannot open, so stay here instead of landing on the offline page.
    if (navigator.onLine === false) {
      if (!said) toast.success("Saved on this device. It sends when you are back online.");
      return;
    }
    if (hard) window.location.assign(continueTarget);
    else router.push(continueTarget);
  }

  function onClick() {
    if (isPending) return;
    haptic("tap");
    if (navigator.onLine === false) return queueAndGo(false);
    startTransition(async () => {
      try {
        const r = await completeAndAdvance(lessonId, courseId, continueTarget);
        if (r?.error) queueAndGo(false);
      } catch (e) {
        // Saved: the server sends us on. Any other address (the task comes
        // first, signed out) means it was not saved, so nothing is cheered.
        if (redirectTarget(e) === continueTarget) celebrate();
        // The redirect itself is left to Next.
        unstable_rethrow(e);
        // The connection dropped, the server stumbled, or a new version went
        // live while this page was open (then the next lesson loads fresh):
        // save through the outbox.
        queueAndGo(unstable_isUnrecognizedActionError(e));
      }
    });
  }

  return (
    <Button
      type="button"
      variant={v2 ? "outline" : alreadyComplete ? "secondary" : "default"}
      size={v2 ? "lg" : undefined}
      disabled={isPending}
      onClick={onClick}
    >
      {label}
      <ArrowRight className="size-4" aria-hidden />
    </Button>
  );
}
