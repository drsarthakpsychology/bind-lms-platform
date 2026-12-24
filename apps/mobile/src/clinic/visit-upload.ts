import { useQuery } from "@tanstack/react-query";

import type * as W from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { api } from "@/auth";
import { patientOf } from "@/forms/details-found";
import { put, withTries, type Picked } from "@/lecture/handin";
import { clinicKeys } from "./api";
import { notSetUp } from "./loaded";
import { newPaperJob, readUpload, UNREADABLE, type PaperJob } from "./papers";
import { NO_VISITS, readMyVisits, readVisitCase } from "./requests";

/**
 * Sending an OPD day: the number of cases and ONE PDF, together. The file goes
 * straight to private storage; Try again never uploads a finished file twice
 * and never makes a second paper (the job keeps its id, as in ./papers.ts).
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

/** Only called once the student ticked that the patient's details are removed (the server refuses it otherwise). */
export async function sendVisit(assignmentId: string, cases: number, f: Picked, onShare: (share: number) => void, job: PaperJob, falseAlarm = false): Promise<W.ClinicVisitCase> {
  const bytes = f.size;
  if (bytes === null) throw new ApiFailure("bad_request", UNREADABLE, 0);
  const key = `${assignmentId}|${f.uri}|${f.name}|${bytes}`;
  if (job.file !== key) Object.assign(job, newPaperJob(), { file: key });
  let top = 0;
  const tell = (x: number) => {
    top = Math.max(top, Math.min(1, x));
    onShare(top);
  };
  const base = `/clinic/opd/visits/${enc(assignmentId)}`;
  if (!job.sent) {
    tell(0);
    await withTries(async () => {
      const prep = readUpload(await api.post<unknown>(`${base}/upload`, { clientId: job.clientId, bytes, name: f.name.slice(0, 200) } satisfies W.ClinicVisitUploadBody));
      job.paperId = prep.paperId;
      await put(f.uri, prep, (s) => tell(s * 0.95));
    });
    job.sent = true;
  }
  tell(0.95);
  let done: W.ClinicVisitCase | null;
  try {
    done = readVisitCase(await withTries(() => api.post<unknown>(`${base}/send`, { paperId: job.paperId!, cases, detailsRemoved: true, ...(falseAlarm ? { falseAlarm: true as const } : {}) } satisfies W.ClinicVisitSendBody)));
  } catch (e) {
    // Patient details in it: the file stays, for "false alarm". Another PDF starts a new job by itself.
    if (patientOf(e)) throw e;
    // The server read the file and said no (not a PDF, too big): the next try sends a file again.
    if (e instanceof ApiFailure && e.code !== "network" && e.status < 500) Object.assign(job, newPaperJob());
    throw e;
  }
  if (!done) throw new ApiFailure("server_error", "It was sent, but the answer could not be read. Pull down to refresh.", 0);
  tell(1);
  return done;
}
