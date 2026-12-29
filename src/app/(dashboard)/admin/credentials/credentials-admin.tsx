"use client";

import * as React from "react";
import { Award, Copy, Download, Eye, Search, ShieldCheck, ShieldX, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { listStudentCredentials, exportCredentialsCsv, type StudentCredentialRow, type CredentialSummary } from "./actions";

const PAGE_SIZE = 50;

function StatusBadge({ status }: { status: string }) {
  if (status === "issued") return <span className="inline-flex items-center gap-1 rounded-full border-2 border-foreground bg-primary px-2 py-0.5 text-[0.65rem] font-bold text-primary-foreground"><ShieldCheck className="size-3" aria-hidden /> Issued</span>;
  if (status === "revoked") return <span className="inline-flex items-center gap-1 rounded-full border-2 border-foreground bg-card px-2 py-0.5 text-[0.65rem] font-bold text-destructive"><ShieldX className="size-3" aria-hidden /> Revoked</span>;
  return <span className="inline-flex items-center gap-1 rounded-full border-2 border-foreground bg-card px-2 py-0.5 text-[0.65rem] font-bold text-muted-foreground"><Clock className="size-3" aria-hidden /> {status}</span>;
}

function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* clipboard unavailable */
        }
      }}
      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border-2 border-foreground bg-card px-2.5 text-xs font-bold text-foreground hover:bg-muted"
    >
      <Copy className="size-3.5" aria-hidden /> {copied ? "Copied" : "Copy"}
    </button>
  );
}

function CredentialRow({ c }: { c: CredentialSummary }) {
  return (
    <li className="flex flex-wrap items-start gap-3 rounded-xl border-2 border-foreground/15 bg-background p-3">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-bold">{c.title}</p>
          <StatusBadge status={c.status} />
          {c.category === "membership" ? (
            <span className="rounded-full border-2 border-foreground bg-brand px-2 py-0.5 text-[0.6rem] font-bold text-brand-foreground">Membership</span>
          ) : (
            <span className="rounded-full border-2 border-foreground/30 bg-muted px-2 py-0.5 text-[0.6rem] font-bold text-muted-foreground">{c.type === "certificate" ? "Certificate" : "Badge"}</span>
          )}
        </div>
        <p className="mt-1 break-all font-mono text-[0.65rem] text-muted-foreground">ID {c.credential_id}</p>
        <p className="break-all font-mono text-[0.65rem] text-link">{c.verifyUrl}</p>
        <p className="mt-0.5 text-caption text-muted-foreground">{c.issued_at ? `Issued ${new Date(c.issued_at).toLocaleDateString()}` : "Not issued"}</p>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <a href={c.verifyUrl} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-full border-2 border-foreground bg-primary px-3 text-xs font-bold text-primary-foreground hover:bg-muted">
          <Eye className="size-3.5" aria-hidden /> View certificate
        </a>
        <a href={`${c.verifyUrl}/certificate`} target="_blank" rel="noreferrer" download className="inline-flex h-8 items-center gap-1.5 rounded-full border-2 border-foreground bg-card px-2.5 text-xs font-bold text-foreground hover:bg-muted">
          <Download className="size-3.5" aria-hidden /> PNG
        </a>
        <CopyLinkButton url={c.verifyUrl} />
      </div>
    </li>
  );
}

function StudentDrawer({ student, onClose }: { student: StudentCredentialRow; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-left">{student.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <dl className="grid grid-cols-2 gap-3 rounded-xl border-2 border-foreground/15 bg-muted/40 p-3">
            <div>
              <dt className="text-eyebrow text-link">Roll number</dt>
              <dd className="font-mono text-small font-bold">{student.roll_number ?? "Not assigned"}</dd>
            </div>
            <div>
              <dt className="text-eyebrow text-link">Cohort</dt>
              <dd className="text-small font-bold">{student.cohort ?? "Not assigned"}</dd>
            </div>
          </dl>

          <div>
            <p className="text-caption font-bold uppercase tracking-wide text-muted-foreground">Membership</p>
            {student.membership ? <ul className="mt-2 space-y-2"><CredentialRow c={student.membership} /></ul> : (
              <p className="mt-2 rounded-xl border-2 border-dashed border-foreground/40 p-3 text-small text-muted-foreground">No membership credential issued.</p>
            )}
          </div>

          <div>
            <p className="text-caption font-bold uppercase tracking-wide text-muted-foreground">Achievements & certificates</p>
            {student.academic.length ? <ul className="mt-2 space-y-2">{student.academic.map((c) => <CredentialRow key={c.credential_id} c={c} />)}</ul> : (
              <p className="mt-2 rounded-xl border-2 border-dashed border-foreground/40 p-3 text-small text-muted-foreground">No academic achievements yet.</p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function CredentialsAdmin({ initial, initialCohorts }: { initial: { rows: StudentCredentialRow[]; total: number }; initialCohorts: string[] }) {
  const [search, setSearch] = React.useState("");
  const [cohort, setCohort] = React.useState("all");
  const [type, setType] = React.useState("all");
  const [status, setStatus] = React.useState("all");
  const [sort, setSort] = React.useState("roll");
  const [page, setPage] = React.useState(1);
  const [rows, setRows] = React.useState(initial.rows);
  const [total, setTotal] = React.useState(initial.total);
  const [selected, setSelected] = React.useState<StudentCredentialRow | null>(null);
  const [exporting, setExporting] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    listStudentCredentials({ search, cohort, type, status, sort, page }).then((r) => {
      if (active) {
        setRows(r.rows);
        setTotal(r.total);
        setPage((p) => Math.min(p, Math.max(1, Math.ceil(r.total / PAGE_SIZE))));
      }
    });
    return () => {
      active = false;
    };
  }, [search, cohort, type, status, sort, page]);

  async function handleExport() {
    setExporting(true);
    try {
      const csv = await exportCredentialsCsv();
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "vibha-student-credentials.csv";
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  }

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-4">
      {/* filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[14rem]">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, roll number or credential ID"
            className="h-10 w-full rounded-full border-2 border-foreground bg-card pl-9 pr-3 text-sm font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60"
          />
        </div>
        <select value={cohort} onChange={(e) => setCohort(e.target.value)} className="h-10 rounded-full border-2 border-foreground bg-card px-3 text-sm font-semibold outline-none">
          <option value="all">All cohorts</option>
          {initialCohorts.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={type} onChange={(e) => setType(e.target.value)} className="h-10 rounded-full border-2 border-foreground bg-card px-3 text-sm font-semibold outline-none">
          <option value="all">All types</option>
          <option value="membership">Membership only</option>
          <option value="academic">With achievements</option>
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-10 rounded-full border-2 border-foreground bg-card px-3 text-sm font-semibold outline-none">
          <option value="all">All statuses</option>
          <option value="issued">Issued</option>
          <option value="revoked">Revoked</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="h-10 rounded-full border-2 border-foreground bg-card px-3 text-sm font-semibold outline-none">
          <option value="roll">Sort: roll number</option>
          <option value="name">Sort: name</option>
          <option value="latest">Sort: latest credential</option>
          <option value="count">Sort: most credentials</option>
        </select>
        <Button type="button" variant="outline" size="sm" onClick={handleExport} disabled={exporting}>
          <Download className="size-4" aria-hidden /> {exporting ? "Exporting…" : "Export CSV"}
        </Button>
      </div>

      <p className="text-caption text-muted-foreground">{total} students</p>

      {/* register */}
      <ul className="space-y-2">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-foreground bg-card p-4">
            <button
              type="button"
              onClick={() => setSelected(r)}
              className="min-w-0 flex-1 text-left transition-colors hover:text-link"
            >
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-bold">{r.name}</p>
                {r.roll_number ? <span className="font-mono text-xs font-semibold text-link">{r.roll_number}</span> : null}
              </div>
              <p className="mt-0.5 text-caption text-muted-foreground">
                {r.cohort ?? "No cohort"}
                {r.latest ? ` · Latest ${new Date(r.latest).toLocaleDateString()}` : ""}
              </p>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {r.membership ? (
                <>
                  <a href={r.membership.verifyUrl} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-full border-2 border-foreground bg-primary px-3 text-xs font-bold text-primary-foreground hover:bg-muted">
                    <Eye className="size-3.5" aria-hidden /> View certificate
                  </a>
                  <span className="inline-flex items-center gap-1 rounded-full border-2 border-foreground bg-brand px-2.5 py-1 text-xs font-bold text-brand-foreground">
                    <Award className="size-3.5" aria-hidden /> Member
                  </span>
                </>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border-2 border-foreground/30 bg-muted px-2.5 py-1 text-xs font-bold text-muted-foreground">No membership</span>
              )}
              <span className="rounded-full border-2 border-foreground bg-card px-2.5 py-1 text-xs font-bold">{r.academic.length} achievement{r.academic.length === 1 ? "" : "s"}</span>
            </div>
          </li>
        ))}
      </ul>

      {rows.length === 0 ? <p className="rounded-2xl border-2 border-dashed border-foreground/40 p-6 text-small text-muted-foreground">No students match these filters.</p> : null}

      {pages > 1 ? (
        <div className="flex items-center justify-between">
          <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
          <span className="text-caption text-muted-foreground">Page {page} of {pages}</span>
          <Button type="button" variant="outline" size="sm" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      ) : null}

      {selected ? <StudentDrawer student={selected} onClose={() => setSelected(null)} /> : null}
    </div>
  );
}
