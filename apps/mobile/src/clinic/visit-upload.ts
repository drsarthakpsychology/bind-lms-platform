import { useQuery } from "@tanstack/react-query";

import type * as W from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { api } from "@/auth";
import { patientOf } from "@/lib/patient-of";
import { withTries, type Picked } from "@/lecture/handin";
import { clinicKeys } from "./api";
import { notSetUp } from "./not-set-up";
import { putPaper } from "./paper-road";
import { arrivedAs, newPaperJob, pdfName, readUpload, UNREADABLE, type PaperJob } from "./papers";
import { NO_VISITS, readMyVisits, readVisitCase } from "./requests";

/**
 * Sending an OPD day: the number of cases and one PDF FOR EACH, together. The
 * files go to private storage; Try again never uploads a finished file twice
 * and never makes a second paper (each job keeps its id, as in ./papers.ts).
 */
const enc = encodeURIComponent;

export const visitKeys = { mine: [...clinicKeys.all, "opd-visits"] as const };

export const visitQo = {
  mine: () => ({
    queryKey: visitKeys.mine,
    queryFn: async (): Promise<W.ClinicMyVisitCases> => {
      try {
        return readMyVisits(await api.get<unknown>("/clinic/opd/visits"));
      } catch (e) {
        if (notSetUp(e) || (e instanceof ApiFailure && e.status === 404)) return NO_VISITS;
        throw e;
      }
    },
  }),
};
export const useMyVisits = () => useQuery(visitQo.mine());

/** The PDF of one case: picked now, or already on the server from before. */
export type CasePdf = { file: Picked; job: PaperJob } | { paperId: string };

/** Only called once the student ticked that the patient's details are removed (the server refuses it otherwise). `pdfs`: case 1 first. */
export async function sendVisit(assignmentId: string, pdfs: readonly CasePdf[], onShare: (share: number) => void, falseAlarm = false, again = true): Promise<W.ClinicVisitCase> {
  const base = `/clinic/opd/visits/${enc(assignmentId)}`;
  const total = pdfs.reduce((n, p) => n + ("file" in p ? (p.file.size ?? 0) : 0), 0) || 1;
  let top = 0;
  const tell = (x: number) => {
    top = Math.max(top, Math.min(1, x));
    onShare(top);
  };
  let before = 0;
  const paperIds: string[] = [];
  for (const [i, p] of pdfs.entries()) {
    if (!("file" in p)) {
      paperIds.push(p.paperId);
      continue;
    }
    const { file: f, job } = p;
    const bytes = f.size;
    if (bytes === null) throw new ApiFailure("bad_request", UNREADABLE, 0);
    if (!job.sent) {
      const start = before;
      tell((start / total) * 0.95);
      const place = () => withTries(async () => {
        const prep = readUpload(await api.post<unknown>(`${base}/upload`, { clientId: job.clientId, bytes, name: pdfName(f.name), caseNo: i + 1 } satisfies W.ClinicVisitUploadBody));
        job.paperId = prep.paperId;
        await putPaper(f.uri, prep, (s) => tell(((start + s * bytes) / total) * 0.95));
      });
      // The phone was closed after it arrived: it is there already, and is not sent a second time.
      const there = (e: unknown) => {
        const id = arrivedAs(e);
        if (!id) throw e;
        job.paperId = id;
      };
      await place().catch(async (e: unknown) => {
        if (arrivedAs(e) || !(e instanceof ApiFailure) || (e.code !== "conflict" && e.code !== "bad_request")) return there(e);
        // This upload is closed (it began a day ago, or belongs to another case). Under its old name it could never go again.
        Object.assign(job, newPaperJob());
        if (e.code !== "conflict") throw e;
        await place().catch(there);
      });
      job.sent = true;
      // Told once more, so whoever keeps the job on the phone writes down that this file is there.
      onShare(top);
    }
    before += bytes;
    paperIds.push(job.paperId!);
  }
  tell(0.95);
  let done: W.ClinicVisitCase | null;
  try {
    done = readVisitCase(await withTries(() => api.post<unknown>(`${base}/send`, { paperIds, cases: pdfs.length, detailsRemoved: true, ...(falseAlarm ? { falseAlarm: true as const } : {}) } satisfies W.ClinicVisitSendBody)));
  } catch (e) {
    // Patient details in it: the files stay, for "false alarm".
    if (patientOf(e)) throw e;
    // The server read a file and said no (not a PDF, too big): that one is sent again next time.
    if (e instanceof ApiFailure && (e.code === "bad_request" || e.code === "not_found" || e.code === "conflict" || e.code === "too_large")) {
      const bad = caseNoOf(e);
      for (const [i, p] of pdfs.entries()) if ("file" in p && (bad === null || bad === i + 1)) Object.assign(p.job, newPaperJob());
      // It lay here for more than a day and the server had cleaned it up: it goes once more by itself.
      if (again && e.details?.expired === true) return sendVisit(assignmentId, pdfs, onShare, falseAlarm, false);
    }
    throw e;
  }
  if (!done) throw new ApiFailure("server_error", "It was sent, but the answer could not be read. Pull down to refresh.", 0);
  tell(1);
  return done;
}

/** "I didn't get a case": no PDF, only what happened. Sending it again is safe. */
export const sendNoCase = async (assignmentId: string, note: string): Promise<W.ClinicVisitCase | null> => readVisitCase(await api.post<unknown>(`/clinic/opd/visits/${enc(assignmentId)}/no-case`, (note.trim() ? { note: note.trim() } : {}) satisfies W.ClinicNoCaseBody));
/** Taken back while it waits. */
export const takeBackNoCase = async (assignmentId: string): Promise<W.ClinicVisitCase | null> => readVisitCase(await api.del<unknown>(`/clinic/opd/visits/${enc(assignmentId)}/no-case`));

/** Which case the server's answer is about, when it says. */
export const caseNoOf = (e: unknown): number | null => (e instanceof ApiFailure && typeof e.details?.caseNo === "number" ? e.details.caseNo : null);
