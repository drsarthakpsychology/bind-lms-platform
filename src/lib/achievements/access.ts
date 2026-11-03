import "server-only";

/**
 * Server-side gate for the student achievements surface.
 *
 * Full production rollout: the Achievements system is available to every
 * eligible student. The one-student demonstration restriction has been lifted;
 * authentication and per-credential ownership checks still apply downstream.
 */
export function achievementsEnabledFor(_userId: string): boolean {
  void _userId;
  return true;
}
