"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { haptic } from "@/lib/haptics";
import { istToday } from "@/lib/practice/streaks";
import { formatDateIST } from "@/lib/format";

export interface SupervisionEntry {
  id: string;
  activity: string;
  hours: number;
  date: string;
  supervisorName?: string;
  supervisorEmail?: string;
  competencyName?: string;
  signoffStatus: "pending" | "requested" | "signed" | "rejected";
}

const SIGN_OFF: Record<SupervisionEntry["signoffStatus"], { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-secondary text-muted-foreground" },
  requested: { label: "Sign-off requested", className: "bg-status-pending-bg text-status-pending-fg" },
  signed: { label: "Signed off", className: "bg-status-success-bg text-status-success-fg" },
  rejected: { label: "Rejected", className: "bg-status-alert-bg text-status-alert-fg" },
};

export function SupervisionLog({
  entries,
  competencies,
}: {
  entries: SupervisionEntry[];
  competencies: Array<{ key: string; name: string }>;
}) {
  const [activity, setActivity] = React.useState("");
  const [hours, setHours] = React.useState("1");
  // Today in India time (the UTC date is yesterday before 5:30 am IST).
  const [date, setDate] = React.useState(() => istToday());
  const [supervisor, setSupervisor] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [competency, setCompetency] = React.useState("");
  const [transferNote, setTransferNote] = React.useState("");
  const [consentPromo, setConsentPromo] = React.useState(false);
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [requestingId, setRequestingId] = React.useState<string | null>(null);
  /** Said after a save or a request, so the form clearing is not the only sign it worked. */
  const [notice, setNotice] = React.useState<string | null>(null);

  const totalHours = entries.reduce((a, e) => a + (e.signoffStatus === "rejected" ? 0 : e.hours), 0);
  const signedHours = entries.filter((e) => e.signoffStatus === "signed").reduce((a, e) => a + e.hours, 0);

  async function requestSignoff(id: string) {
    setRequestingId(id);
    setError(null);
    try {
      const res = await fetch("/api/practice/supervision/signoff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entryId: id }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(j?.error ?? "The request did not go through. Try again.");
        return;
      }
      setNotice("Sign-off requested.");
      haptic("success");
      router.refresh();
    } catch {
      setError("Connection lost. Nothing was sent. Try again.");
    } finally {
      setRequestingId(null);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !activity.trim()) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    haptic("tap");
    try {
      const res = await fetch("/api/practice/supervision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          activity: activity.trim(),
          hours: Number(hours),
          date,
          supervisorName: supervisor.trim() || undefined,
          supervisorEmail: email.trim() || undefined,
          competencyKey: competency || undefined,
          transferNote: transferNote.trim() || undefined,
          consentPromo,
        }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(j?.error ?? "That did not save. What you typed is still here. Try again.");
        return;
      }
      setActivity("");
      setHours("1");
      setSupervisor("");
      setEmail("");
      setCompetency("");
      setTransferNote("");
      setNotice("Hours logged.");
      haptic("success");
      router.refresh();
    } catch {
      setError("Connection lost. Nothing was sent. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* summary */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border-2 border-border bg-card p-4">
          <p className="text-caption text-muted-foreground">Total logged</p>
          <p className="text-numeric text-h2 font-semibold">{totalHours.toFixed(1)}h</p>
        </div>
        <div className="rounded-lg border-2 border-border bg-card p-4">
          <p className="text-caption text-muted-foreground">Signed off</p>
          <p className="text-numeric text-h2 font-semibold">{signedHours.toFixed(1)}h</p>
        </div>
      </div>

      {/* log form */}
      <form onSubmit={submit} className="space-y-3 rounded-lg border-2 border-border bg-card p-5 hard-shadow-sm">
        <p className="text-base font-semibold">Log a supervision contact hour</p>
        <div>
          <label htmlFor="sup-activity" className="text-caption font-medium text-muted-foreground">Activity</label>
          <input
            id="sup-activity"
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
            maxLength={1000}
            placeholder="e.g. Case review with Dr. Rao: formulation of the OCD case"
            className="mt-1 min-h-11 w-full rounded-md border-2 border-border bg-background px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <label htmlFor="sup-hours" className="text-caption font-medium text-muted-foreground">Hours</label>
            <input
              id="sup-hours"
              type="number"
              min={0}
              max={200}
              step={0.5}
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-md border-2 border-border bg-background px-3 py-2 text-numeric text-base focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label htmlFor="sup-date" className="text-caption font-medium text-muted-foreground">Date</label>
            <input
              id="sup-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-md border-2 border-border bg-background px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label htmlFor="sup-comp" className="text-caption font-medium text-muted-foreground">Competency (passport)</label>
            <select
              id="sup-comp"
              value={competency}
              onChange={(e) => setCompetency(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-md border-2 border-border bg-background px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">None</option>
              {competencies.map((c) => (
                <option key={c.key} value={c.key}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="sup-supervisor" className="text-caption font-medium text-muted-foreground">Supervisor</label>
            <input
              id="sup-supervisor"
              value={supervisor}
              onChange={(e) => setSupervisor(e.target.value)}
              placeholder="Name"
              className="mt-1 min-h-11 w-full rounded-md border-2 border-border bg-background px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>
        {/* A9 transfer loop: the outcome measure */}
        <div className="rounded-md border border-border bg-secondary/30 p-3">
          <p className="text-caption font-semibold text-muted-foreground">What you tried, and what happened</p>
          <label htmlFor="transfer-note" className="mt-2 block text-caption font-medium text-muted-foreground">
            What did you try that you practised here, and what happened?
          </label>
          <textarea enterKeyHint="enter"
            id="transfer-note"
            value={transferNote}
            onChange={(e) => setTransferNote(e.target.value)}
            rows={2}
            maxLength={2000}
            placeholder="e.g. I used the open-question funnel from the Decoder in a real intake. The client opened up about the debt within two questions."
            className="mt-1 w-full resize-none rounded-md border-2 border-border bg-background px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 text-caption text-muted-foreground">
            <input type="checkbox" checked={consentPromo} onChange={(e) => setConsentPromo(e.target.checked)} className="size-5 shrink-0 accent-[var(--foreground)]" />
            <span>You may use this note in course materials, without my name.</span>
          </label>
        </div>

        {error ? <p className="text-small font-semibold text-status-alert-fg" role="alert">{error}</p> : null}
        <p role="status" className={notice ? "flex items-center gap-1.5 text-small font-semibold" : "sr-only"}>
          {notice ? <Check className="size-4 shrink-0" aria-hidden /> : null}
          {notice ?? ""}
        </p>
        <button
          type="submit"
          disabled={busy || !activity.trim()}
          className="min-h-11 rounded-md border-2 border-border bg-primary px-4 py-2 text-small font-semibold text-primary-foreground hard-shadow-sm transition-transform active:translate-y-px active:hard-shadow-none disabled:opacity-50"
        >
          {busy ? "Saving" : "Log hours"}
        </button>
      </form>

      {/* history */}
      {entries.length === 0 ? (
        <p className="text-small text-muted-foreground">
          No hours logged yet. Your first entry will show here.
        </p>
      ) : (
        <ul className="space-y-2">
          {entries.map((e) => {
            const so = SIGN_OFF[e.signoffStatus];
            return (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-lg border-2 border-border bg-card px-4 py-3">
                <div className="min-w-0 flex-1 basis-48">
                  <p className="text-small font-medium [overflow-wrap:anywhere]">{e.activity}</p>
                  <p className="text-caption text-muted-foreground">
                    {formatDateIST(e.date)} · {e.hours}h{e.supervisorName ? ` · ${e.supervisorName}` : ""}
                    {e.competencyName ? ` · ${e.competencyName}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-caption font-medium ${so.className}`}>{so.label}</span>
                  {e.signoffStatus === "pending" ? (
                    <button
                      type="button"
                      disabled={requestingId === e.id}
                      onClick={() => void requestSignoff(e.id)}
                      className="min-h-11 rounded-md border-2 border-border bg-background px-3 py-1 text-caption font-semibold text-foreground transition-colors hover:bg-secondary disabled:opacity-50"
                    >
                      {requestingId === e.id ? "Requesting" : "Request sign-off"}
                    </button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
