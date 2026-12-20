/**
 * Plain words and rules for the OPD case papers review page. Pure, so the
 * page and its tests share them.
 */
import type { ClinicOpdAdminPaper, ClinicOpdCaseSource, ClinicOpdPaperFilter, ClinicOpdPaperKind, ClinicOpdPaperState } from "@/lib/app-api/contract";
import { dayShort } from "@/components/clinic/format";

export const PAPER_FILTERS: { id: ClinicOpdPaperFilter | "all"; label: string }[] = [
  { id: "waiting", label: "To review" },
  { id: "missing", label: "Missing" },
  { id: "late", label: "Late" },
  { id: "redo", label: "Sent back" },
  { id: "accepted", label: "Accepted" },
  { id: "all", label: "All" },
];

export const KIND_LABEL: Record<ClinicOpdPaperKind, string> = { case: "Case paper", mmcq: "MMCQ paper", other: "Paper" };
export const SOURCE_LABEL: Record<ClinicOpdCaseSource, string> = { opd: "OPD visit", offline: "Done offline", admin: "Added by staff" };

const STATUS_WORDS: Record<ClinicOpdAdminPaper["status"], { text: string; tone: "ok" | "warn" | "alert" | "info" | "quiet" }> = {
  uploading: { text: "Uploading", tone: "quiet" },
  submitted: { text: "New", tone: "info" },
  under_review: { text: "Opened", tone: "info" },
  approved: { text: "Accepted", tone: "ok" },
  changes_requested: { text: "Changes asked", tone: "warn" },
  rejected: { text: "Not accepted", tone: "alert" },
  superseded: { text: "Older version", tone: "quiet" },
  abandoned: { text: "Upload stopped", tone: "quiet" },
};

export function paperStatus(p: Pick<ClinicOpdAdminPaper, "status">): { text: string; tone: "ok" | "warn" | "alert" | "info" | "quiet" } {
  return STATUS_WORDS[p.status] ?? { text: p.status, tone: "quiet" };
}

export function missingState(s: ClinicOpdPaperState, dueOn: string | null): { text: string; tone: "alert" | "quiet" } {
  if (s === "overdue") return { text: dueOn ? `Late, was due ${dayShort(dueOn)}` : "Late", tone: "alert" };
  return { text: dueOn ? `Due ${dayShort(dueOn)}` : "Not due yet", tone: "quiet" };
}

/** "1.4 MB", "820 KB". */
export function sizeText(bytes: number | null): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** A decision needs a note unless it accepts the paper. */
export function noteNeeded(decision: "approve" | "changes" | "reject"): boolean {
  return decision !== "approve";
}

/** Can this paper still get a decision? (New, opened, or already decided and changed again.) */
export function decidable(p: Pick<ClinicOpdAdminPaper, "status">): boolean {
  return p.status === "submitted" || p.status === "under_review" || p.status === "approved" || p.status === "changes_requested" || p.status === "rejected";
}

/** The filter from the address ("waiting" when none or unknown). */
export function filterFrom(v: string | null | undefined): ClinicOpdPaperFilter | "all" {
  return PAPER_FILTERS.some((f) => f.id === v) ? (v as ClinicOpdPaperFilter | "all") : "waiting";
}

/** The address of the papers page with these filters (empty ones left out). */
export function papersHref(q: { cohort: string; show?: string | null; from?: string | null; to?: string | null; paper?: string | null; q?: string | null }): string {
  const p = new URLSearchParams();
  p.set("cohort", q.cohort);
  if (q.show && q.show !== "waiting") p.set("show", q.show);
  if (q.from) p.set("from", q.from);
  if (q.to) p.set("to", q.to);
  if (q.q) p.set("q", q.q);
  if (q.paper) p.set("paper", q.paper);
  return `/admin/clinic/opd-board/papers?${p.toString()}`;
}
