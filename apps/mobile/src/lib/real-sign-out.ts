import { onSignedOut, session } from "@/auth";

/**
 * Only a real sign-out, never a test-mode switch. The session runs every sign-out listener
 * on a test-mode switch too (so caches and waiting saves are cleared), but the admin's own
 * pins, recents and study reminder must survive entering and leaving test mode. On a real
 * sign-out the tokens are already gone when the listeners run; on a switch they are not.
 */
export function onRealSignOut(fn: () => void): () => void {
  return onSignedOut(() => {
    let signedIn = false;
    try {
      signedIn = session.hasTokens();
    } catch {
      signedIn = false;
    }
    if (!signedIn) fn();
  });
}
