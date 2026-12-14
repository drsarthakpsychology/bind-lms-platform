import "server-only";

/**
 * "A new task is live" notice, sent when a lecture task goes live.
 *
 * Adapter: the notice itself lives in src/lib/notify/tasks.ts
 * (`notifyTaskLive(assignmentId)`, once per task), built in a parallel
 * package. Until that file is on main this is a quiet no-op. At merge, replace
 * the body with:
 *
 *   const { notifyTaskLive } = await import("@/lib/notify/tasks");
 *   await notifyTaskLive(assignmentId);
 *
 * A failed notice never fails the save.
 */
export async function announceTaskLive(assignmentId: string): Promise<void> {
  try {
    void assignmentId;
  } catch {
    // never block the save
  }
}
