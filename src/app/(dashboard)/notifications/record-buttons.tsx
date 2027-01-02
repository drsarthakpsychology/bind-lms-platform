"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { fieldClass, primaryButton, quietButton } from "@/components/ds/parts";
import type { TodayRecordState } from "@/lib/app-api/contract-today";
import { answerRecord, changeRecord } from "./record-actions";

function useSend() {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const send = async (work: () => Promise<string | null>, done: string) => {
    if (busy) return;
    setBusy(true);
    const wrong = await work().catch(() => "Could not reach the server. Try again.");
    setBusy(false);
    if (wrong) toast.error(wrong);
    else toast.success(done);
    // Also after a no: somebody else may have answered it.
    router.refresh();
  };
  return { busy, send };
}

/** What can be done with a record: one main action, one quiet one. A decided one has only "Change", when that is possible. */
export function RecordButtons({ recordKey, state, web, name, here, change, open = false }: { recordKey: string; state: TodayRecordState; web: string | null; name: string | null; /** Yes and no are given right here. */ here: boolean; change: { tells: boolean } | null; open?: boolean }) {
  const { busy, send } = useSend();
  const [no, setNo] = React.useState(open);
  const [note, setNote] = React.useState("");
  const [sure, setSure] = React.useState(false);
  const first = name?.trim().split(/\s+/)[0] || "The student";
  if (state !== "waiting" && change)
    return sure ? (
      <div className="flex min-w-0 flex-col gap-3">
        <p className="type-body">{change.tells ? `It waits for you again, and ${first} is told that.` : "It waits for you again. Nobody is told."}</p>
        <span className="flex flex-wrap gap-2">
          <button type="button" disabled={busy} className={primaryButton} onClick={() => void send(() => changeRecord(recordKey), "It waits for you again.").then(() => setSure(false))}>
            {busy ? "Changing" : "Yes, change it"}
          </button>
          <button type="button" disabled={busy} className={quietButton} onClick={() => setSure(false)}>
            Not now
          </button>
        </span>
      </div>
    ) : (
      <button type="button" className={`${quietButton} self-start`} onClick={() => setSure(true)}>
        Change
      </button>
    );
  if (state === "waiting" && here)
    return no ? (
      <form
        className="flex min-w-0 flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          void send(() => answerRecord(recordKey, false, note), `Declined. ${first} is told.`);
        }}
      >
        <label className="flex min-w-0 flex-col gap-1.5">
          <span className="type-small font-semibold">Reason for {first} (you can leave it empty)</span>
          <input autoFocus value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} className={fieldClass} />
        </label>
        <span className="flex flex-wrap gap-2">
          <button type="submit" disabled={busy} className={primaryButton}>
            {busy ? "Declining" : "Decline"}
          </button>
          <button type="button" disabled={busy} className={quietButton} onClick={() => setNo(false)}>
            Back
          </button>
        </span>
      </form>
    ) : (
      <span className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={busy} className={primaryButton} onClick={() => void send(() => answerRecord(recordKey, true), `Accepted. ${first} is told.`)}>
          {busy ? "Accepting" : "Accept"}
        </button>
        <button type="button" disabled={busy} className={quietButton} onClick={() => setNo(true)}>
          Decline
        </button>
      </span>
    );
  const talk = /^(doubt|concern):/.test(recordKey);
  return web && (state === "waiting" || talk) ? (
    <Link href={web} className={`${primaryButton} self-start`}>
      {state === "waiting" ? "Answer it" : "Open it"}
    </Link>
  ) : null;
}

/** On a row of the list: Accept at once, or open the reason for a no. */
export function RowButtons({ recordKey, href, name }: { recordKey: string; href: string; name: string | null }) {
  const { busy, send } = useSend();
  const first = name?.trim().split(/\s+/)[0] || "The student";
  return (
    <span className="flex flex-wrap gap-2 pb-3 pl-5">
      <button type="button" disabled={busy} className={quietButton} onClick={() => void send(() => answerRecord(recordKey, true), `Accepted. ${first} is told.`)}>
        {busy ? "Accepting" : "Accept"}
      </button>
      <Link href={href} prefetch={false} className={quietButton}>
        Decline
      </Link>
    </span>
  );
}
