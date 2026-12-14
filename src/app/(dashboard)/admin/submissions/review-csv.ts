import { istStamp, toCsv } from "@/lib/forms/csv";
import { REVIEW_STATE_LABELS } from "./review-words";

/**
 * The lecture task spreadsheet: one row per student on the roster (Not sent
 * included). Cells are formula safe (toCsv); the route adds the byte order
 * mark so Excel reads Hindi and Gujarati names.
 */

export type CsvTaskRow = {
  name: string;
  email: string | null;
  rollNumber: string | null;
  cohorts: string[];
  state: string;
  sentAt: string | null;
  late: boolean;
  link: { url: string; handle: string | null } | null;
  redoCount: number;
  score: number | null;
  feedback: string | null;
  note: string | null;
  reviewedAt: string | null;
  flags: { text: string }[];
};

export type CsvLecture = { courseTitle: string; lectureTitle: string; kindLabel: string; maxMarks: number | null };

export const REVIEW_CSV_HEAD = [
  "Name",
  "Email",
  "Roll number",
  "Cohort",
  "Course",
  "Lecture",
  "Kind",
  "Status",
  "Link",
  "LinkedIn name in link",
  "Sent at (India time)",
  "Late",
  "Redo count",
  "Marks",
  "Out of",
  "Feedback",
  "Student note",
  "Reviewed at (India time)",
  "Flags",
];

export function reviewCsvLine(lec: CsvLecture, r: CsvTaskRow): unknown[] {
  return [
    r.name,
    r.email ?? "",
    r.rollNumber ?? "",
    r.cohorts.join(", "),
    lec.courseTitle,
    lec.lectureTitle,
    lec.kindLabel,
    REVIEW_STATE_LABELS[r.state] ?? r.state,
    r.link?.url ?? "",
    r.link?.handle ?? "",
    r.sentAt ? istStamp(r.sentAt) : "",
    r.state === "not_done" ? "" : r.late ? "Yes" : "No",
    r.state === "not_done" ? "" : r.redoCount,
    r.score ?? "",
    lec.maxMarks ?? "",
    r.feedback ?? "",
    r.note ?? "",
    r.reviewedAt ? istStamp(r.reviewedAt) : "",
    r.flags.map((f) => f.text).join("; "),
  ];
}

export function reviewCsv(lines: { lecture: CsvLecture; row: CsvTaskRow }[]): string {
  return toCsv([REVIEW_CSV_HEAD, ...lines.map((l) => reviewCsvLine(l.lecture, l.row))]);
}

/** A safe file name part from a title. */
export function fileSlug(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "tasks";
}
