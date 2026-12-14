import Link from "next/link";
import { cn } from "@/lib/utils";
import { loadStudentTasks } from "@/lib/admin/submissions-review";
import { Block, Empty, Rows, Status, Tag, nameLink, table, type Tone } from "../_v2/kit";
import { REVIEW_STATE_LABELS } from "./review-words";

const TONE: Record<string, Tone> = { not_done: "quiet", sent: "warn", redo: "info", accepted: "ok", rejected: "alert", returned: "quiet" };

/**
 * The Tasks table on the admin student page: every live task on a lecture
 * they can watch now (lecture, status, late, link, marks) and "Sent x of y
 * must-do tasks". Server component; call it only on an admin page.
 */
export async function StudentTasks({ userId }: { userId: string }) {
  const r = await loadStudentTasks(userId).catch(() => null);
  if (!r) return null;
  const line = r.mustDo.total ? `Sent ${r.mustDo.sent} of ${r.mustDo.total} must-do tasks` : "No must-do tasks yet";
  return (
    <Block title="Tasks" count={r.tasks.length || undefined} action={<span className="type-small text-muted-foreground">{line}</span>}>
      {r.tasks.length ? (
        <>
          <table className={cn(table.root, "hidden md:table")}>
            <thead>
              <tr>
                <th scope="col" className={table.th}>Lecture</th>
                <th scope="col" className={table.th}>Status</th>
                <th scope="col" className={table.th}>Late</th>
                <th scope="col" className={table.th}>Link</th>
                <th scope="col" className={cn(table.th, "text-right")}>Marks</th>
              </tr>
            </thead>
            <tbody>
              {r.tasks.map((t) => (
                <tr key={t.lessonId} className={table.tr}>
                  <td className={table.td}>
                    <Link href={`/admin/submissions?lesson=${t.lessonId}`} className={nameLink}>{t.lectureTitle}</Link>
                    <span className="block type-caption text-muted-foreground">
                      {t.kindLabel}
                      {t.required ? "" : " · optional"}
                    </span>
                  </td>
                  <td className={cn(table.td, "whitespace-nowrap")}><Status tone={TONE[t.state] ?? "quiet"}>{REVIEW_STATE_LABELS[t.state] ?? t.state}</Status></td>
                  <td className={table.td}>{t.state !== "not_done" && t.late ? <Tag tone="warn">Sent late</Tag> : null}</td>
                  <td className={cn(table.td, "max-w-64")}>
                    {t.link ? (
                      <a href={t.link} target="_blank" rel="noopener noreferrer nofollow" className="font-semibold text-link underline underline-offset-4 [overflow-wrap:anywhere]">
                        {t.link.replace(/^https:\/\/(www\.)?/, "")}
                      </a>
                    ) : null}
                  </td>
                  <td className={cn(table.td, table.num)}>{t.score !== null ? `${t.score}${t.maxMarks !== null ? ` / ${t.maxMarks}` : ""}` : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Rows className="md:hidden">
            {r.tasks.map((t) => (
              <li key={t.lessonId} className="flex min-w-0 flex-col gap-1 py-3">
                <Link href={`/admin/submissions?lesson=${t.lessonId}`} className={nameLink}>{t.lectureTitle}</Link>
                <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 type-small text-muted-foreground">
                  <Status tone={TONE[t.state] ?? "quiet"}>{REVIEW_STATE_LABELS[t.state] ?? t.state}</Status>
                  {t.state !== "not_done" && t.late ? <Tag tone="warn">Sent late</Tag> : null}
                  {t.score !== null ? <span className="type-num">Marks {t.score}{t.maxMarks !== null ? ` / ${t.maxMarks}` : ""}</span> : null}
                </span>
                {t.link ? (
                  <a href={t.link} target="_blank" rel="noopener noreferrer nofollow" className="type-small font-semibold text-link underline underline-offset-4 [overflow-wrap:anywhere]">
                    {t.link.replace(/^https:\/\/(www\.)?/, "")}
                  </a>
                ) : null}
              </li>
            ))}
          </Rows>
        </>
      ) : (
        <Empty>No live tasks on the lectures this student can watch.</Empty>
      )}
    </Block>
  );
}
