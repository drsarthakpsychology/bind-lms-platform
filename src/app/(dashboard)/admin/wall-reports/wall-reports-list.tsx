"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { haptic } from "@/lib/haptics";
import { Flag, CheckCircle2 } from "lucide-react";
import { Empty, Notice, btn } from "../_v2/kit";
import { formatDateIST } from "@/lib/format";

interface ReportRow {
  id: string;
  content: string;
  reason: string;
  createdAt: string;
  /** What was reported and where, for example "Answer in Doubts". */
  label?: string;
  /** The doubt it is about, to read it whole or answer it. */
  href?: string | null;
}

/**
 * The reported-content queue. Faculty resolves a report (status → resolved);
 * the content stays visible on the wall unless they remove it separately.
 */
export function WallReportsList({ reports, v2 = false }: { reports: ReportRow[]; v2?: boolean }) {
  const [rows, setRows] = React.useState<ReportRow[]>(reports);
  const [busy, setBusy] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  /** Set a report's state; false when it did not save (the error line says why). */
  async function send(id: string, status: "open" | "resolved"): Promise<boolean> {
    const res = await fetch("/api/admin/wall-reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reportId: id, status }),
    }).catch(() => null);
    if (res?.ok) return true;
    const j = (await res?.json().catch(() => null)) as { error?: string } | null;
    setError(`Not saved. ${j?.error ?? "Check your internet, then try again."}`);
    return false;
  }

  async function resolve(id: string) {
    if (busy) return;
    const at = rows.findIndex((x) => x.id === id);
    const row = rows[at];
    if (!row) return;
    setBusy(id);
    setError(null);
    haptic("tap");
    try {
      if (!(await send(id, "resolved"))) return;
      setRows((r) => r.filter((x) => x.id !== id));
      haptic("success");
      // Resolving only changes the report's state, so Undo opens it again and puts the row back where it was.
      toast.success("Report resolved.", {
        duration: 8000,
        action: {
          label: "Undo",
          onClick: () =>
            void send(id, "open").then((ok) => {
              if (ok) setRows((r) => (r.some((x) => x.id === id) ? r : [...r.slice(0, at), row, ...r.slice(at)]));
            }),
        },
      });
    } finally {
      setBusy(null);
    }
  }

  if (v2) {
    if (rows.length === 0) return <Empty>Nothing reported.</Empty>;
    return (
      <div className="flex min-w-0 flex-col gap-3">
        {error ? <Notice tone="alert">{error}</Notice> : null}
        <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
          {rows.map((r) => (
            <li key={r.id} className="flex min-w-0 flex-col gap-2 py-4 md:flex-row md:items-start md:justify-between md:gap-6">
              <div className="flex min-w-0 max-w-[65ch] flex-col gap-1.5">
                {r.label ? <p className="type-small font-semibold">{r.label}</p> : null}
                <blockquote className="border-l-2 border-[var(--ds-card-line)] pl-3 type-body [overflow-wrap:anywhere]">{r.content}</blockquote>
                <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">
                  <span className="font-semibold text-foreground">{r.reason}</span> · reported {new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" })}
                </p>
              </div>
              <span className="flex shrink-0 flex-wrap gap-2">
                {r.href ? (
                  <Link href={r.href} className={btn.quiet}>
                    Open the doubt
                  </Link>
                ) : null}
                <button type="button" onClick={() => void resolve(r.id)} disabled={busy === r.id} className={`${btn.quiet} self-start`}>
                  <CheckCircle2 aria-hidden /> {busy === r.id ? "Resolving" : "Resolve"}
                </button>
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-md border-2 border-dashed border-border bg-card p-8 text-center">
        <p className="flex items-center justify-center gap-2 text-base font-medium">
          <CheckCircle2 className="size-4 text-status-success-fg" aria-hidden /> Nothing reported
        </p>
        <p className="mt-1 text-small text-muted-foreground">
          No open reports right now.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error ? <p className="text-small text-status-alert-fg" role="alert">{error}</p> : null}
      {rows.map((r) => (
        <div key={r.id} className="rounded-md border-2 border-border bg-card p-4">
          <div className="flex items-center justify-between text-caption text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Flag className="size-3.5 text-status-pending-fg" aria-hidden />
              Reported · {formatDateIST(r.createdAt)}
            </span>
          </div>
          {r.label ? <p className="mt-2 text-small font-semibold">{r.label}</p> : null}
          <blockquote className="mt-2 rounded-md border border-border bg-background p-3 text-small italic">
            {r.content}
          </blockquote>
          <p className="mt-2 text-small">
            <span className="font-semibold text-muted-foreground">Reason: </span>
            {r.reason}
          </p>
          <button
            type="button"
            onClick={() => void resolve(r.id)}
            disabled={busy === r.id}
            className="mt-3 rounded-md border-2 border-border bg-primary px-3 py-1.5 text-caption font-semibold text-primary-foreground hard-shadow-sm transition-transform active:translate-y-px disabled:opacity-50"
          >
            {busy === r.id ? "Resolving…" : "Resolve report"}
          </button>
        </div>
      ))}
    </div>
  );
}