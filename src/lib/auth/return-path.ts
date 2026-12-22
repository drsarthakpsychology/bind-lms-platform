import { safeInternalPath } from "@/lib/safe-path";

/** Where to go after signing in: a page of this site, never the sign-in pages themselves. Null means the usual front door. */
export function returnPath(raw: unknown): string | null {
  const p = safeInternalPath(raw);
  if (!p || /^\/(login|setup|set-password|expired|paused|api)(\/|\?|$)/.test(p) || p === "/") return null;
  return p;
}

/** The sign-in address that comes back to `path` afterwards. */
export function loginHref(path: string): string {
  const back = returnPath(path);
  return back ? `/login?next=${encodeURIComponent(back)}` : "/login";
}
