import "server-only";
import { allRows, allRowsIn } from "@/lib/db/all-rows";
import { longDate, istDay } from "@/lib/certificates/kinds";
import type { Db } from "@/lib/clinic/data";
import { DATA_GROUPS, LEFT_OUT, type DataTable } from "./data-tables";

/**
 * A copy of everything kept about one student, as one page that opens in any
 * browser. It is made fresh for the download and never stored. Every read
 * asks for that student's rows only, and every row is checked again here.
 */

type Row = Record<string, unknown>;
type Part = { spec: DataTable; rows: Row[]; total: number };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Keys and storage places, who on the staff did it, and inner ids: never in the file. */
const NEVER = /token|secret|password|(^|_)hash$|sha256|r2_key|storage_path|bucket|provider|resend_id|push_|_by$|^by_|reviewer_id|^actor$|^organization_id$|^client_id$|^request_hash$|_html$|^html$|attempt$/i;
const keep = (spec: DataTable, col: string) => (spec.only ? spec.only.includes(col) : !NEVER.test(col) && !spec.not?.includes(col) && col !== (spec.col ?? "user_id"));

const missingTable = (e: { code?: string; message?: string }) => e.code === "42P01" || e.code === "PGRST205" || (/schema cache|does not exist/i.test(e.message ?? "") && !/column/i.test(e.message ?? ""));

/** Names for the inner ids a person would ask about. */
const NAMES: Record<string, { table: string; cols: string; label: string; say: (r: Row) => string }> = {
  session_id: { table: "clinic_sessions", cols: "id, title, date", label: "Session", say: (r) => [r.title, r.date ? longDate(String(r.date)) : null].filter(Boolean).join(", ") },
  lesson_id: { table: "lessons", cols: "id, title", label: "Lecture", say: (r) => String(r.title ?? "") },
  assignment_id: { table: "assignments", cols: "id, title", label: "Assignment", say: (r) => String(r.title ?? "") },
  cohort_id: { table: "cohorts", cols: "id, name", label: "Batch", say: (r) => String(r.name ?? "") },
  course_id: { table: "courses", cols: "id, title", label: "Course", say: (r) => String(r.title ?? "") },
  competency_id: { table: "competencies", cols: "id, name", label: "Skill", say: (r) => String(r.name ?? "") },
};

/** The whole file must fit in one answer of the server (about 4 MB once packed). */
export const MAX_BYTES = 2_800_000;
const LOG_ROWS = 500;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const label = (col: string) => {
  const w = col.replace(/_/g, " ").trim();
  return w.charAt(0).toUpperCase() + w.slice(1);
};
function when(v: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(v)) return null;
  const t = Date.parse(v);
  if (!Number.isFinite(t)) return null;
  return `${longDate(istDay(new Date(t)))}, ${new Date(t + 5.5 * 3600000).toISOString().slice(11, 16)}`;
}

async function readTable(db: Db, spec: DataTable, who: { id: string; email: string | null }): Promise<Row[] | "missing" | "failed"> {
  const col = spec.col ?? "user_id";
  const mine = col === "email" ? who.email?.trim().toLowerCase() : who.id;
  if (!mine) return [];
  const r = await allRows<Row>(() => {
    let q = db.from(spec.table).select("*");
    q = col === "email" ? q.ilike(col, mine.replace(/[\\%_]/g, "\\$&")) : q.eq(col, mine);
    for (const o of (spec.order ?? "id").split(",")) q = q.order(o);
    return q;
  }, 30_000);
  if (r.error) {
    if (missingTable(r.error)) return "missing";
    console.error("data copy:", spec.table, r.error.code, r.error.message);
    return "failed";
  }
  // Checked again: a row that is not this student's never goes in, whatever the read answered.
  return ((r.data ?? []) as Row[]).filter((x) => String(x[col] ?? "").trim().toLowerCase() === mine.toLowerCase());
}

/** The names of the files a student handed in (the files stay on VIBHA). */
async function handedInFiles(db: Db, submissions: Row[]): Promise<Row[] | null> {
  const ids = submissions.map((s) => String(s.id));
  const r = await allRowsIn<Row>(ids, (c) => db.from("submission_files").select("id, submission_id, original_name, format, size_bytes, created_at").in("submission_id", c).order("id"));
  if (r.error) return missingTable(r.error) ? [] : null;
  return (r.data ?? []).filter((f) => ids.includes(String(f.submission_id)));
}

function valueHtml(v: unknown): string {
  if (v === true) return "Yes";
  if (v === false) return "No";
  if (typeof v === "object") return `<pre>${esc(JSON.stringify(v, null, 1))}</pre>`;
  const s = String(v);
  return esc(when(s) ?? s);
}

/** One row as its label and value pairs, with inner ids turned into names or left out. */
function cells(spec: DataTable, row: Row, names: Map<string, string>): [string, string][] {
  const out: [string, string][] = [];
  for (const [col, v] of Object.entries(row)) {
    if (v === null || v === undefined || v === "" || !keep(spec, col)) continue;
    if (typeof v === "string" && UUID.test(v)) {
      const say = NAMES[col] ? names.get(v) : undefined;
      if (say) out.push([NAMES[col]!.label, esc(say)]);
      continue;
    }
    if (Array.isArray(v) && (!v.length || v.every((x) => typeof x === "string" && UUID.test(x)))) continue;
    out.push([label(col), valueHtml(v)]);
  }
  return out;
}

function partHtml(p: Part, names: Map<string, string>): string {
  const rows = p.rows.map((r) => cells(p.spec, r, names)).filter((c) => c.length);
  if (!rows.length) return "";
  const heads = [...new Set(rows.flatMap((r) => r.map(([k]) => k)))];
  const short = p.rows.length < p.total ? `<p>The newest ${p.rows.length} of ${p.total}.</p>` : "";
  const body =
    rows.length === 1
      ? `<dl>${rows[0]!.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join("")}</dl>`
      : `<div class="t"><table><thead><tr>${heads.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows
          .map((r) => {
            const m = new Map(r);
            return `<tr>${heads.map((h) => `<td>${m.get(h) ?? ""}</td>`).join("")}</tr>`;
          })
          .join("")}</tbody></table></div>`;
  return `<details${rows.length === 1 ? " open" : ""}><summary>${esc(p.spec.title)}${rows.length > 1 ? ` (${p.total})` : ""}</summary>${short}${body}</details>`;
}

const CSS =
  "body{font:16px/1.5 system-ui,sans-serif;color:#111;background:#fff;max-width:960px;margin:0 auto;padding:24px 16px}h1{font-size:28px;margin:0 0 4px}h2{font-size:20px;margin:32px 0 8px}details{border-top:1px solid #d9d9d9;padding:4px 0}summary{cursor:pointer;font-weight:600;padding:10px 0}.t{overflow-x:auto}table{border-collapse:collapse;font-size:14px}th,td{text-align:left;vertical-align:top;padding:6px 12px 6px 0;border-bottom:1px solid #eee;min-width:80px;max-width:420px;overflow-wrap:anywhere}dl{display:grid;grid-template-columns:minmax(120px,1fr) 2fr;gap:6px 16px;margin:0 0 12px}dt{color:#4d4d4d}dd{margin:0;overflow-wrap:anywhere}pre{white-space:pre-wrap;max-height:320px;overflow:auto;margin:0;font-size:13px}";

/** `without`: tables to leave out of this copy, each with the line that says so. */
export async function buildDataCopy(db: Db, who: { id: string; email: string | null; name: string }, now: number, without: Readonly<Record<string, string>> = {}): Promise<string> {
  const failed: string[] = [];
  const parts = new Map<string, Part>();
  const all = DATA_GROUPS.flatMap((g) => g.tables).filter((t) => !(t.table in without));
  // A few at a time, so one download never fills the database's connections.
  for (let i = 0; i < all.length; i += 8) {
    await Promise.all(
      all.slice(i, i + 8).map(async (spec) => {
        const rows = await readTable(db, spec, who);
        if (rows === "failed") failed.push(spec.title);
        else if (rows !== "missing" && rows.length) parts.set(spec.table, { spec, rows, total: rows.length });
      }),
    );
  }
  const files = parts.has("submissions") ? await handedInFiles(db, parts.get("submissions")!.rows) : [];
  const filesSpec: DataTable = { table: "submission_files", title: "Files you handed in" };
  if (files === null) failed.push(filesSpec.title);

  const names = new Map<string, string>();
  await Promise.all(
    Object.entries(NAMES).map(async ([col, n]) => {
      const ids = [...parts.values()].flatMap((p) => p.rows.map((r) => r[col])).filter((v): v is string => typeof v === "string" && UUID.test(v));
      const r = await allRowsIn<Row>(ids, (c) => db.from(n.table).select(n.cols).in("id", c).order("id"));
      for (const x of r.data ?? []) names.set(String(x.id), n.say(x));
    }),
  );

  const draw = () =>
    DATA_GROUPS.map((g, i) => {
      const inner = g.tables.map((s) => (parts.has(s.table) ? partHtml(parts.get(s.table)!, names) : "")).join("") + (i === 1 && files?.length ? partHtml({ spec: filesSpec, rows: files, total: files.length }, names) : "");
      return inner ? `<h2>${esc(g.title)}</h2>${inner}` : "";
    }).join("");
  let body = draw();
  if (Buffer.byteLength(body) > MAX_BYTES) {
    for (const p of parts.values()) {
      const by = p.spec.log;
      if (by && p.rows.length > LOG_ROWS) p.rows = [...p.rows].sort((a, b) => String(b[by] ?? "").localeCompare(String(a[by] ?? ""))).slice(0, LOG_ROWS);
    }
    body = draw();
  }
  const list = (xs: readonly string[]) => `<ul>${xs.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><title>My VIBHA data</title><style>${CSS}</style></head><body><h1>My VIBHA data</h1><p>${esc(who.name)}, ${longDate(istDay(new Date(now)))}. Times are in India time.</p>${body}${
    failed.length ? `<h2>Could not be read</h2><p>Download again, or ask us for these parts.</p>${list(failed)}` : ""
  }<h2>Not in this file</h2>${list([...Object.values(without), ...LEFT_OUT])}</body></html>`;
}
