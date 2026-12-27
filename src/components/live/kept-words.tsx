"use client";

import { usePathname } from "next/navigation";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { clearAdminDrafts, dropOldAdminDrafts } from "@/lib/drafts/admin-drafts";
import { BYE_COOKIE } from "@/lib/drafts/bye";
import { clearKept, dropKept, KEPT_EVENT, readKept, type KeptWords } from "@/lib/drafts/kept-words";

const NONE: KeptWords[] = [];
/** The words this person was writing when the website closed: on the closed page, and after it opened again. */
export function KeptWordsCard({ owner }: { owner: string }) {
  const last = React.useRef<{ raw: string; list: KeptWords[] }>({ raw: "[]", list: NONE });
  const list = React.useSyncExternalStore(
    (fn) => {
      window.addEventListener(KEPT_EVENT, fn);
      return () => window.removeEventListener(KEPT_EVENT, fn);
    },
    () => {
      const now = readKept(owner);
      const raw = JSON.stringify(now);
      if (raw !== last.current.raw) last.current = { raw, list: now };
      return last.current.list;
    },
    () => NONE,
  );
  const [copied, setCopied] = React.useState<string | null>(null);
  if (!list.length) return null;
  const copy = async (x: KeptWords) => {
    try {
      await navigator.clipboard.writeText(x.text);
      setCopied(x.id);
    } catch {
      setCopied(null);
    }
  };
  return (
    <section aria-label="What you were writing" data-testid="kept-words" className="mx-auto mb-6 flex w-full max-w-xl flex-col gap-4 rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] bg-card p-4">
      <h2 className="type-h3">Your words are safe</h2>
      <p className="type-small text-muted-foreground">You were writing this when we closed. It was not sent. Copy it and paste it again when the page is open.</p>
      {list.map((x) => (
        <div key={x.id} className="flex min-w-0 flex-col gap-2">
          {x.label ? <p className="type-small font-semibold">{x.label}</p> : null}
          <p className="max-h-48 overflow-y-auto whitespace-pre-wrap type-body select-text [overflow-wrap:anywhere]">{x.text}</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" className="min-h-11" onClick={() => void copy(x)}>
              {copied === x.id ? "Copied" : "Copy"}
            </Button>
            <Button type="button" variant="secondary" className="min-h-11" onClick={() => dropKept(owner, x.id)}>
              Put away
            </Button>
          </div>
        </div>
      ))}
    </section>
  );
}

/** After a log out, on whatever page comes next. Being signed out in another way keeps the words: they come back with the same person. */
export function ClearKept() {
  const path = usePathname();
  React.useEffect(() => dropOldAdminDrafts(), []);
  React.useEffect(() => {
    if (!document.cookie.split("; ").some((c) => c.startsWith(`${BYE_COOKIE}=`))) return;
    clearKept();
    clearAdminDrafts();
    document.cookie = `${BYE_COOKIE}=; Max-Age=0; path=/`;
  }, [path]);
  return null;
}
