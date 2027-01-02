import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { messageOf } from "@/api/errors";
import { queryClient } from "@/api/queries";
import type { ClinicMyVisitCases } from "@/api/contract";
import { NO_CASE_WORDS } from "@/clinic/opd-day";
import { sendNoCase, useMyVisits, visitKeys } from "@/clinic/visit-upload";
import { Button, changed, Empty, Field, forgetField, goBack, Load, open, say, Screen, T } from "@/next/kit";
import { dayLine } from "./logic";

const MAX = 300;

/** Went to the OPD and saw no patient: what happened, if they want to say it, and Send. No PDF is asked for. */
export function NoCasePage() {
  const { day } = useLocalSearchParams<{ day?: string }>();
  const q = useMyVisits();
  const v = q.data?.visits.find((x) => x.assignmentId === day || x.date === day);
  const keep = `no-case:${v?.assignmentId ?? ""}`;
  const [note, setNote] = React.useState("");
  const send = async () => {
    if (!v) return false;
    try {
      const done = await sendNoCase(v.assignmentId, note);
      forgetField(keep);
      if (done) queryClient.setQueryData<ClinicMyVisitCases>(visitKeys.mine, (old) => (old ? { ...old, visits: old.visits.map((x) => (x.assignmentId === done.assignmentId ? done : x)) } : old));
      changed("papers.send");
      // The day says it itself as soon as the answer is here.
      if (!done) say("Sent. Kavya checks it");
      goBack("/home");
      return true;
    } catch (e) {
      say(messageOf(e), 7000);
      return false;
    }
  };
  const can = v?.canNoCase === true;
  return (
    <Screen
      title={NO_CASE_WORDS.link}
      back="/clinic"
      under={v ? dayLine(v.date) : undefined}
      dock={
        can ? (
          <Button icon="send" onPress={send} needsNet done="Sent" testID="no-case-send">
            Send
          </Button>
        ) : undefined
      }
      testID="no-case-page"
    >
      <Load q={q} what="this day" skeleton="card">
        {() =>
          can ? (
            <>
              <T>{NO_CASE_WORDS.lead}</T>
              <Field label={NO_CASE_WORDS.ask} help={NO_CASE_WORDS.hint} value={note} onChange={setNote} lines={4} max={MAX} keep={keep} testID="no-case-note" />
            </>
          ) : (
            <Empty title={v?.noCase ? NO_CASE_WORDS.sent : "Nothing to send here"} button="See my cases" onPress={() => open("/clinic/cases")}>
              {v?.noCase ? "Kavya checks it, then you are present." : "This is for an OPD day that has begun and has no papers yet."}
            </Empty>
          )
        }
      </Load>
    </Screen>
  );
}
