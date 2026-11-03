import "server-only";

/**
 * Server-side feature gate for the student achievements surface.
 *
 * While the feature is in its controlled demonstration phase, set
 * `DEMO_ACHIEVEMENTS_USER_ID` to the single student who may see and use the
 * My Achievements page. Every other student is rejected here (and at the page
 * boundary), not merely hidden in the UI — so the feature cannot be reached
 * by guessing the route. Leave the variable unset to enable the feature for
 * all students (the eventual full rollout).
 */
export function achievementsEnabledFor(userId: string): boolean {
  const gated = process.env.DEMO_ACHIEVEMENTS_USER_ID;
  if (!gated) return true;
  return userId === gated;
}
