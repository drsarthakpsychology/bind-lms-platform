"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { EndButton } from "@/components/admin/end-sheet";
import type { EndBatch } from "@/lib/people/end";
import type { RemovalData, RemovalPerson, RemovalRequest } from "@/lib/people/removal";
import { Field, btn, control } from "../_v2/kit";
import { declineDeletion } from "./actions";

const ROLE: Record<RemovalPerson["role"], string> = { admin: "Super Admin", view_admin: "View Admin", student: "Student", alumni: "Alumni" };
const STATE: Record<RemovalPerson["state"], string> = { active: "Has access", locked: "Locked", removed: "Ended" };
type View = "batches" | "requests" | "everyone" | "removed";

const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "");

function PersonRow({ p, canWrite }: { p: RemovalPerson; canWrite: boolean }) {
  const blocked = p.isYou || p.role === "admin";
  return (
    <li className="flex flex-col gap-2 border-b border-[var(--ds-hairline)] py-3 sm:flex-row sm:items-center sm:justify-between" data-testid={`remove-row-${p.id}`}>
      <div className="min-w-0">
        <p className="type-small font-semibold [overflow-wrap:anywhere]">
          {p.name}
          {p.isYou ? <span className="font-normal text-muted-foreground"> (you)</span> : null}
        </p>
        <p className="type-caption text-muted-foreground [overflow-wrap:anywhere]">
          {ROLE[p.role]}
          {p.rollNumber ? ` · ${p.rollNumber}` : ""}
          {p.email ? ` · ${p.email}` : ""}
        </p>
        <p className={`type-caption ${p.state === "removed" ? "text-status-alert-fg" : "text-muted-foreground"}`}>
          {STATE[p.state]}
          {p.state === "removed" && p.removedAt ? ` on ${day(p.removedAt)}` : ""}
          {p.note ? `. ${p.note}` : ""}
        </p>
      </div>
      {canWrite && !blocked ? (
        <div className="flex flex-wrap gap-2">
          {/* An unfinished delete can only be finished, never restored. */}
          {p.unfinished ? null : <EndButton target={{ kind: "student", id: p.id, name: p.name, confirmWord: p.confirmWord, ended: p.state === "removed" }} />}
          {p.state === "removed" ? <EndButton target={{ kind: "student", id: p.id, name: p.name, confirmWord: p.confirmWord, ended: true }} start="delete" label="Delete for good" /> : null}
        </div>
      ) : canWrite && p.role === "admin" && !p.isYou ? (
        <p className="type-caption text-muted-foreground">Change to View Admin in Admins first.</p>
      ) : null}
    </li>
  );
}

function RequestRow({ r, canWrite }: { r: RemovalRequest; canWrite: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState("");
  const decline = () =>
    start(async () => {
      setError(null);
      const res = await declineDeletion(r.id, reason.trim() || undefined).catch(() => ({ error: "Could not reach the server. Try again.", warning: undefined }));
      if (res.error) return setError(res.error);
      if (res.warning) setError(res.warning);
      setDeclining(false);
      router.refresh();
    });
  return (
    <li className="flex flex-col gap-2 border-b border-[var(--ds-hairline)] py-3" data-testid={`request-${r.id}`}>
      <div className="min-w-0">
        <p className="type-small font-semibold [overflow-wrap:anywhere]">{r.name}</p>
        <p className="type-caption text-muted-foreground [overflow-wrap:anywhere]">
          Asked on {day(r.createdAt)}
          {r.email ? ` · ${r.email}` : ""}
        </p>
        {r.reason ? <p className="type-small [overflow-wrap:anywhere]">&ldquo;{r.reason}&rdquo;</p> : null}
        {r.status !== "open" ? <p className="type-caption text-muted-foreground">{r.status === "done" ? "Account deleted" : "Declined"}{r.handledAt ? ` on ${day(r.handledAt)}` : ""}</p> : null}
      </div>
      {error ? <p role="alert" className="type-small text-status-alert-fg">{error}</p> : null}
      {canWrite && r.status === "open" && declining ? (
        <form
          className="flex min-w-0 flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            decline();
          }}
        >
          <Field label="Reason for the student (optional)">
            <input autoFocus value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} className={control} />
          </Field>
          <span className="flex gap-2">
            <button type="submit" disabled={pending} className={btn.danger}>
              {pending ? "Declining" : "Decline"}
            </button>
            <button type="button" disabled={pending} onClick={() => setDeclining(false)} className={btn.ghost}>
              Keep waiting
            </button>
          </span>
        </form>
      ) : canWrite && r.status === "open" ? (
        <div className="flex flex-wrap gap-2">
          {r.accountGone ? null : <EndButton target={{ kind: "student", id: r.userId, name: r.name, confirmWord: r.confirmWord, ended: false, requestId: r.id }} start="delete" label="Approve and delete" />}
          <button type="button" className={btn.quiet} onClick={() => setDeclining(true)} aria-label={`Decline ${r.name}`}>
            Decline
          </button>
        </div>
      ) : null}
    </li>
  );
}

function BatchRow({ b, canWrite }: { b: EndBatch; canWrite: boolean }) {
  const target = { kind: "batch" as const, id: b.id, name: b.name, confirmWord: b.name, ended: b.ended };
  return (
    <li className="flex flex-col gap-2 border-b border-[var(--ds-hairline)] py-3 sm:flex-row sm:items-center sm:justify-between" data-testid={`end-batch-${b.id}`}>
      <div className="min-w-0">
        <p className="type-small font-semibold [overflow-wrap:anywhere]">{b.name}</p>
        <p className="type-caption text-muted-foreground">
          {b.people} {b.people === 1 ? "person" : "people"}
          {b.ended ? `. Ended${b.endedAt ? ` on ${day(b.endedAt)}` : ""}` : ""}
        </p>
      </div>
      {canWrite ? (
        <div className="flex flex-wrap gap-2">
          <EndButton target={target} />
          {b.ended ? <EndButton target={target} start="delete" label="Delete for good" /> : null}
        </div>
      ) : null}
    </li>
  );
}

export function RemoveClient({ data, batches, canWrite }: { data: RemovalData; batches: EndBatch[]; canWrite: boolean }) {
  const open = data.requests.filter((r) => r.status === "open");
  const [view, setView] = useState<View>(open.length ? "requests" : "batches");
  const [q, setQ] = useState("");
  const people = useMemo(() => {
    const s = q.trim().toLowerCase();
    return data.people.filter((p) => (view === "removed" ? p.state === "removed" : true) && (!s || `${p.name} ${p.email ?? ""} ${p.rollNumber ?? ""}`.toLowerCase().includes(s)));
  }, [data.people, q, view]);
  const removed = data.people.filter((p) => p.state === "removed").length;
  const tabs: { id: View; label: string }[] = [
    { id: "batches", label: "Batches" },
    { id: "requests", label: `Asked to delete${open.length ? ` (${open.length})` : ""}` },
    { id: "everyone", label: "Students and staff" },
    { id: "removed", label: `Ended${removed ? ` (${removed})` : ""}` },
  ];
  return (
    <div className="space-y-4">
      {!canWrite ? <p className="type-small text-muted-foreground">You have view-only access. Ask a Super Admin to end a student or a batch.</p> : null}
      <div role="tablist" aria-label="Show" className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={view === t.id} onClick={() => setView(t.id)} className={view === t.id ? btn.ink : btn.quiet}>
            {t.label}
          </button>
        ))}
      </div>
      {view === "batches" ? (
        <section aria-label="Batches">
          {batches.length ? <ul>{batches.map((b) => <BatchRow key={b.id} b={b} canWrite={canWrite} />)}</ul> : <p className="py-6 type-small text-muted-foreground">No batches yet.</p>}
        </section>
      ) : view === "requests" ? (
        <section aria-label="Asked to delete">
          <p className="type-small text-muted-foreground">People who asked, from the app, for their account to be deleted. Approve to delete it, or decline to keep it.</p>
          {!data.requestsReady ? (
            <p className="py-6 type-small text-muted-foreground">Requests are not stored yet. Each one still reaches you as a notification.</p>
          ) : data.requests.length ? (
            <ul>{data.requests.map((r) => <RequestRow key={r.id} r={r} canWrite={canWrite} />)}</ul>
          ) : (
            <p className="py-6 type-small text-muted-foreground">No one has asked.</p>
          )}
        </section>
      ) : (
        <section aria-label={view === "removed" ? "Ended" : "Students and staff"}>
          <input type="search" aria-label="Search people" placeholder="Search by name, email or roll number" value={q} onChange={(e) => setQ(e.target.value)} className={`${control} w-full`} />
          {people.length ? <ul>{people.map((p) => <PersonRow key={p.id} p={p} canWrite={canWrite} />)}</ul> : <p className="py-6 type-small text-muted-foreground">{view === "removed" ? "No one has ended." : "No one matches."}</p>}
        </section>
      )}
    </div>
  );
}
