import * as React from "react";
import { View } from "react-native";

import { Figures, Quiet } from "@/admin/kit";
import { space } from "@/theme";
import { cohortStore, useAdminClinicToday, useClinicStudents } from "../api";
import { caseTarget } from "../logic";
import { StudentOpdDays } from "./student-sheet";

/**
 * The OPD tab of a student's page, first thing to see: attendance, cases and
 * leaves left, then their OPD days (add, move, take off) and their cases.
 * `cohortIds`: the student's batches. Clinic shows one batch at a time, so a
 * student of another one brings that batch with them.
 */
export function StudentOpd({ userId, cohortIds }: { userId: string; cohortIds: readonly string[] }) {
  const today = useAdminClinicToday();
  const seen = today.data?.cohorts.filter((c) => !c.ended).map((c) => c.id) ?? [];
  const mine = cohortIds.filter((c) => seen.includes(c));
  const wrong = !!today.data && !!mine.length && !mine.includes(today.data.cohortId ?? "");
  const move = wrong ? mine[0]! : null;
  React.useEffect(() => {
    if (move) cohortStore.set({ id: move });
  }, [move]);
  const list = useClinicStudents();
  const s = list.data?.items.find((x) => x.studentId === userId);
  if (today.data && !mine.length) return <Quiet>This student is not in a running batch, so there is no OPD.</Quiet>;
  if (wrong) return null;
  return (
    <View style={{ gap: space[5] }} testID="student-opd">
      {s ? (
        <Figures
          items={[
            { value: s.attendancePct === null ? "None yet" : `${s.attendancePct}%`, label: "attendance", testID: "student-opd-attendance" },
            { value: s.opd === false ? "Not doing OPD" : `${s.casesDone} of ${caseTarget(s.opdTotal, s.extras)}`, label: "cases" },
            { value: String(s.leavesLeft), label: s.leavesLeft === 1 ? "leave left" : "leaves left" },
          ]}
        />
      ) : null}
      <StudentOpdDays userId={userId} />
    </View>
  );
}
