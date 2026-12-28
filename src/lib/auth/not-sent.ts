import { unstable_isUnrecognizedActionError, unstable_rethrow } from "next/navigation";

/**
 * What a sign-in or setup form says when its send did not come back (no
 * internet, a dropped connection). Without this the error goes to the page's
 * error screen and what was typed is lost. Next.js's own signals (the redirect
 * after a good sign-in) are passed on.
 */
export function notSentMessage(error: unknown, could: string): string {
  unstable_rethrow(error);
  // The site was updated while this page was open: trying again cannot work, a reload does.
  if (unstable_isUnrecognizedActionError(error)) return "This page is out of date. Reload it and try again.";
  return `${could} Check your connection and try again.`;
}
