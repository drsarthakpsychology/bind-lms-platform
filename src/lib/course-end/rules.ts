import type { CourseRequestDecision, CourseRequestKind, CourseRequestStatus, CourseRequestStep } from "@/lib/app-api/contract";

/**
 * How a request moves. Pure.
 *   letter       waiting, preparing, ready
 *   certificate  waiting, preparing, ready (printed), then posted or collected
 *   data         waiting, ready (the download is open for DATA_OPEN_DAYS)
 * Declining needs a reason. Take back goes one step back and never sends anything.
 */
export const DATA_OPEN_DAYS = 7;

export type State = { kind: CourseRequestKind; status: CourseRequestStatus; step: CourseRequestStep | null; delivery: "post" | "collect" | null };
export type Move = { status: CourseRequestStatus; step: CourseRequestStep | null; message: string };

/** The next state, or null when that is not possible from here. */
export function nextState(s: State, d: CourseRequestDecision): Move | null {
  const to = (status: CourseRequestStatus, message: string, step: CourseRequestStep | null = null): Move => ({ status, step, message });
  const { kind, status, step } = s;
  switch (d) {
    case "approve":
      if (status !== "waiting") return null;
      return kind === "data" ? to("ready", "Approved. They can download it now.") : to("preparing", "Approved.");
    case "decline":
      return status === "waiting" || status === "preparing" ? to("declined", "Declined.") : null;
    case "ready":
      return kind === "letter" && status === "preparing" ? to("ready", "Marked ready.") : null;
    case "printed":
      return kind === "certificate" && status === "preparing" ? to("ready", "Marked printed.", "printed") : null;
    case "posted":
      return kind === "certificate" && status === "ready" && step === "printed" && s.delivery === "post" ? to("ready", "Marked posted.", "posted") : null;
    case "collected":
      return kind === "certificate" && status === "ready" && step === "printed" && s.delivery === "collect" ? to("ready", "Marked collected.", "collected") : null;
    case "take_back":
      if (status === "declined" || status === "preparing") return to("waiting", "Waiting again.");
      if (status !== "ready") return null;
      if (kind === "data") return to("waiting", "Taken back. The download is closed.");
      if (step === "posted" || step === "collected") return to("ready", "Taken back.", "printed");
      return to("preparing", "Taken back.");
  }
}

/** Finished: nothing more for the admin to do. */
export function isDone(s: State): boolean {
  if (s.status === "declined") return true;
  return s.status === "ready" && (s.kind !== "certificate" || s.step === "posted" || s.step === "collected");
}
