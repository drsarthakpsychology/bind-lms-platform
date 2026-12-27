import { onlineManager, useQuery } from "@tanstack/react-query";
import * as React from "react";

import { doubtListView } from "@/api/adapt-learn";
import type { AskDoubtBody, Conduct, DoubtPlace, DoubtRow } from "@/api/contract";
import { ApiFailure, messageOf } from "@/api/errors";
import { newWriteKey, queueWrite } from "@/api/queued";
import { useMe } from "@/api/queries";
import { api } from "@/auth";
import { patientOf } from "@/forms/patient-of";
import { haptic } from "@/lib/haptics";
import { findPatientDetails, patientDetailsMessage, type PatientDetail } from "@/lib/patient-details";
import { toast } from "@/lib/toast";
import { changed } from "@/next/connections";
import { keepField } from "@/next/kit";
import { askWords, samePlace } from "@/screens/doubts/place";

/** Asking a doubt: the same rules as today's app (src/screens/doubts/ask-here.tsx), without a look. */

/** Slower than this and the words are kept and sent by themselves. */
const WAIT_MS = 8000;

/** My doubts about this very place, and whether doubts are open to me at all. */
export function useSpot(place: DoubtPlace): { shut: boolean; mine: DoubtRow | null; conduct: Conduct | null } {
  const role = useMe().data?.role;
  const staff = role === "admin" || role === "view_admin";
  const q = useQuery({ queryKey: ["doubts", "spots"], enabled: !staff, staleTime: 60_000, queryFn: async () => doubtListView(await api.get<unknown>("/doubts", { query: { spots: 1 } })) });
  const closed = q.error instanceof ApiFailure && ["scope", "access_block", "feature_off", "feature_locked"].includes(q.error.code);
  const here = q.data?.items.filter((d) => d.place && samePlace(d.place, place)) ?? [];
  return { shut: staff || closed, mine: here.find((d) => d.answer) ?? here[0] ?? null, conduct: q.data?.conduct && !q.data.conduct.accepted ? q.data.conduct : null };
}

/** Kept words were refused when nobody was looking any more: they are not lost, and the student hears of it. */
export async function notSent(keep: string, text: string, e: unknown): Promise<void> {
  await keepField(keep, text);
  haptic.warn();
  const p = patientOf(e);
  toast.show(`Your question was not sent. ${(p && patientDetailsMessage(p)) || messageOf(e)} Your words are kept.`, 7000);
}

export type Sent = { how: "sent"; id: string | null } | { how: "later" };
export type Asking = { text: string; wrong?: boolean; topic?: string; kind?: "doubt" | "complaint"; place?: DoubtPlace; agreed: boolean };

/**
 * Sends one doubt, once, also when the internet is weak. `keep`: the name of the field it was typed in. A no that
 * comes after "it goes by itself" puts the words back there and says so; it used to be lost without a word.
 */
export function useAsk(keep: string) {
  const [error, setError] = React.useState<string | null>(null);
  const [patient, setPatient] = React.useState<PatientDetail[] | null>(null);
  const key = React.useRef<string | null>(null);
  const clear = () => {
    setError(null);
    setPatient(null);
  };
  const send = async (a: Asking, falseAlarm = false): Promise<Sent | null> => {
    const words = askWords(a.text, !!a.wrong);
    if (!words) {
      setError("Write your question first.");
      return null;
    }
    setError(null);
    // Looked at here first: words kept for later must not be refused when nobody is looking.
    const found = falseAlarm ? [] : findPatientDetails(words.title, words.body);
    setPatient(found.length ? found : null);
    if (found.length) {
      haptic.warn();
      return null;
    }
    key.current ??= newWriteKey();
    const body: AskDoubtBody = {
      ...words,
      ...(a.place ? { place: { ...a.place, ...(a.wrong && a.place.q ? { wrong: true } : {}) } } : {}),
      ...(a.topic ? { topic: a.topic } : {}),
      ...(a.kind ? { markAs: a.kind } : {}),
      clientId: key.current,
      acceptConduct: a.agreed || undefined,
      ...(falseAlarm ? { falseAlarm: true } : {}),
    };
    const going = queueWrite({ method: "POST", path: "/doubts", body, key: key.current }).then(
      (r) => {
        changed("doubt.ask");
        return { how: "sent" as const, id: (r as { id?: string } | undefined)?.id ?? null };
      },
      (e: unknown) => ({ e }),
    );
    let timer: ReturnType<typeof setTimeout> | undefined;
    const late = !onlineManager.isOnline() ? Promise.resolve({ how: "later" as const }) : new Promise<{ how: "later" }>((ok) => (timer = setTimeout(() => ok({ how: "later" }), WAIT_MS)));
    const r = await Promise.race([going, late]);
    clearTimeout(timer);
    if ("e" in r) {
      haptic.warn();
      const p = patientOf(r.e);
      if (p) setPatient(p);
      else setError(messageOf(r.e));
      return null;
    }
    if (r.how === "later")
      void going.then((x) => {
        if ("e" in x) void notSent(keep, a.text, x.e);
      });
    key.current = null;
    return r;
  };
  return { send, error, patient, clear };
}
