import { BATCH_LABEL, dayLong } from "@/components/clinic/format";
import type { ClinicOpdSessionLine } from "@/lib/app-api/contract";
import { Block, Empty, More, RowLink, Rows, Status } from "../../_v2/kit";

/** "2 to approve", "1 not sent yet", or how many came. */
export function lineWords(s: ClinicOpdSessionLine): { text: string; tone: "info" | "quiet" | "ok" } {
  if (s.waiting) return { text: `${s.waiting} to approve`, tone: "info" };
  if (s.left) return { text: `${s.left} not sent yet`, tone: "quiet" };
  return { text: `${s.present} of ${s.expected} present`, tone: "ok" };
}

const oldest = (a: ClinicOpdSessionLine, b: ClinicOpdSessionLine) => a.date.localeCompare(b.date);

/** The OPD sessions up to today. The ones with work come first, oldest on top; each opens its own page. */
export function OpdSessions({ sessions, cohort }: { sessions: readonly ClinicOpdSessionLine[]; cohort: string | null }) {
  const work = sessions.filter((s) => s.waiting || s.left).sort((a, b) => Number(!a.waiting) - Number(!b.waiting) || oldest(a, b));
  const done = sessions.filter((s) => !s.waiting && !s.left);
  const row = (s: ClinicOpdSessionLine) => {
    const w = lineWords(s);
    return <RowLink key={s.sessionId} href={`/admin/clinic/session/${s.sessionId}${cohort ? `?cohort=${cohort}` : ""}`} title={`${dayLong(s.date)}, ${BATCH_LABEL[s.batch].toLowerCase()}`} meta={w.tone === "ok" ? undefined : `${s.present} of ${s.expected} present`} end={<Status tone={w.tone}>{w.text}</Status>} />;
  };
  return (
    <>
      <Block title="To do" count={work.length || undefined}>
        {work.length ? <Rows label="OPD sessions to do">{work.map(row)}</Rows> : <Empty>Every OPD session is done.</Empty>}
      </Block>
      {done.length ? (
        <More summary="Done">
          <Rows label="OPD sessions done">{done.map(row)}</Rows>
        </More>
      ) : null}
    </>
  );
}
