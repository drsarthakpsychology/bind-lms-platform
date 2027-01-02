import Link from "next/link";
import { QrCode } from "lucide-react";

import { KIND_LABEL, dayLong, timeRange } from "@/components/clinic/format";
import { loadLiveAttendance, markAttendance, markReached } from "../../../../_clinic/bridge";
import { bulkMark, checkOutAll, giveFullAttendance, loadAttendanceCsv, loadRecording, markAllOnTime, setRecording, setTracking } from "../../../../_clinic/tracking-bridge";
import { AdminPage, btn } from "../../../_v2/kit";
import { sendNotificationAction } from "../../../emails/notify-actions";
import { isOpdKind } from "@/lib/clinic/scannable";
import { OpdAttendance } from "../../_ui/opd-attendance";
import { LiveAttendance } from "../../_ui/live-attendance";
import { SessionRecording } from "../../_ui/session-recording";
import { clinicAdmin, cohortOf } from "../../_ui/page-bits";

import { clinicDb } from "@/lib/clinic/db";
import { mayApprove } from "@/lib/clinic/papers/records";
import { opdDecideVisit, opdPaperLink } from "../../opd-board/actions";
import { ClinicLoadError } from "../../_ui/load-error";

export const dynamic = "force-dynamic";
export const metadata = { title: "Attendance" };

/** One session: who is in, who left, who is late or missing; mark by hand. */
export default async function SessionAttendancePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ cohort?: string; q?: string; show?: string }> }) {
  const { me, canWrite, q: asked } = await clinicAdmin(searchParams);
  // The finder's search and chip, kept in the address so Back and a reload do not lose them.
  const sp = await searchParams;
  const find = { query: typeof sp.q === "string" ? sp.q : null, chip: typeof sp.show === "string" ? sp.show : null };
  const { id } = await params;
  const res = await loadLiveAttendance(id);
  const s = res.ok ? res.data.session : null;
  const q = cohortOf(asked, s?.cohortIds);
  const canApprove = canWrite || Boolean(s && isOpdKind(s.kind) && (await mayApprove(clinicDb(), me, s.cohortIds)));
  const recording = s && !isOpdKind(s.kind) ? await loadRecording(id) : null;
  return (
    <AdminPage
      back={{ href: `/admin/clinic${q}`, label: "Clinic" }}
      title={s ? s.title || KIND_LABEL[s.kind] : "Attendance"}
      lead={s ? `${dayLong(s.date)}, ${timeRange(s.start, s.end)}${s.place ? `, ${s.place}` : ""}` : undefined}
      actions={
        // Once tracking is ready, Show code sits with Start tracking below.
        s && s.status !== "cancelled" && !isOpdKind(s.kind) && res.ok && res.data.open && !res.data.tracking?.ready ? (
          <Link href={`/admin/clinic/session/${id}/code${q}`} className={btn.primary}>
            <QrCode aria-hidden /> Show code
          </Link>
        ) : null
      }
    >
      {recording?.ok && recording.data.ready ? <SessionRecording first={recording.data} canWrite={canWrite} save={setRecording} /> : null}
      {res.ok && isOpdKind(res.data.session.kind) ? (
        <OpdAttendance first={res.data} sessionId={id} canWrite={canWrite} canApprove={canApprove} bulk={bulkMark} csv={loadAttendanceCsv} load={loadLiveAttendance} reached={markReached} decide={opdDecideVisit} link={opdPaperLink} otherHref={`/admin/clinic/opd-board/papers${q}`} />
      ) : res.ok ? <LiveAttendance first={res} sessionId={id} load={loadLiveAttendance} mark={markAttendance} canWrite={canWrite} tools={{ track: setTracking, bulk: bulkMark, onTimeAll: markAllOnTime, csv: loadAttendanceCsv, checkOutAll, full: giveFullAttendance }} codeHref={`/admin/clinic/session/${id}/code${q}`} find={find} notify={canWrite ? sendNotificationAction : undefined} /> : <ClinicLoadError res={res} what="this session" href={`/admin/clinic/session/${id}${q}`} />}
    </AdminPage>
  );
}
