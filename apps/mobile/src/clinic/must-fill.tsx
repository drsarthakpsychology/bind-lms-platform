import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FirstSteps } from "@/screens/auth/first-steps";
import * as React from "react";
import { Modal, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ApiFailure } from "@/api/errors";
import { api, session, useSession } from "@/auth";
import { Button, T } from "@/ds";
import { layout, space, useTheme } from "@/theme";
import { clinicKeys, useOpd } from "./api";
import { MUST_FILL, missingLine, readPrefsCheck } from "./opd-list";
import { OpdForm, StepFooter, type StepBar } from "./opd-form";
import { useMyRound } from "./rounds";
import { useMyTeam } from "./teams";

/**
 * OPD preferences must be filled: the ONE OPD form (the same steps as on the
 * OPD screen) over the student tabs, until the server says
 * they are complete. Only for students the admin put on the OPD list. No close:
 * the Android back button does nothing, there is no scrim to tap; Sign out
 * stays. It goes away the moment the save is done. An older server answers
 * 404 and nothing shows.
 *
 * Motion: a native fade (an occasional modal; Reduce Motion keeps a fade,
 * which is gentle). No slide, no spring.
 */

export const prefsCheckKey = [...clinicKeys.all, "prefs-check"] as const;

export async function fetchPrefsCheck() {
  try {
    return readPrefsCheck(await api.get<unknown>("/clinic/opd/prefs-check"));
  } catch (e) {
    // An older server (404), or OPD not set up: no pop-up. Anything else tries again later.
    if (e instanceof ApiFailure && (e.code === "not_found" || e.code === "unavailable" || e.code === "forbidden")) return readPrefsCheck(null);
    throw e;
  }
}

export function OpdMustFill() {
  const ready = useSession((s) => s.phase === "ready" && !s.gate);
  const check = useQuery({ queryKey: prefsCheckKey, queryFn: fetchPrefsCheck, enabled: ready, staleTime: 60_000 });
  const must = ready && check.data?.mustFill === true;
  if (!must) return null;
  return <Gate missing={check.data!.missing} />;
}

function Gate({ missing }: { missing: NonNullable<ReturnType<typeof readPrefsCheck>>["missing"] }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const opd = useOpd();
  const round = useMyRound();
  const team = useMyTeam();
  const [done, setDone] = React.useState(false);
  // Back and Next are pinned at the bottom of the pop-up, in reach without scrolling past the calendar.
  const [bar, setBar] = React.useState<StepBar | null>(null);
  const p = opd.data;
  if (done || !p?.plan || !p.plan.availability.canEditDetails || p.plan.availability.datesSet === false) return null;
  const need = missingLine(missing);
  return (
    <Modal visible animationType="fade" onRequestClose={() => undefined} testID="opd-must-fill-modal" statusBarTranslucent navigationBarTranslucent>
      <View style={{ flex: 1, backgroundColor: c.bg }} accessibilityViewIsModal testID="opd-must-fill">
        <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: insets.top + space[5], paddingBottom: space[6], paddingHorizontal: layout.gutter, gap: space[5], maxWidth: 640, width: "100%", alignSelf: "center" }}>
          <FirstSteps now={3} />
          <View style={{ gap: space[2] }}>
            <T v="h1" accessibilityRole="header">
              {MUST_FILL.title}
            </T>
            <T tone="muted" testID="opd-must-fill-line">
              {need ? `${MUST_FILL.line} ${need}` : MUST_FILL.line}
            </T>
          </View>
          <OpdForm
            a={p.plan.availability}
            round={round.data ?? null}
            team={team.data?.ready ? team.data : null}
            pin={setBar}
            onSaved={() => {
              setDone(true);
              void qc.invalidateQueries({ queryKey: prefsCheckKey });
            }}
          />
          <Button kind="text" label={MUST_FILL.signOut} onPress={() => void session.signOut()} testID="opd-must-fill-sign-out" />
        </ScrollView>
        {bar ? (
          <View style={{ borderTopWidth: 1, borderTopColor: c.hairline, backgroundColor: c.bg, paddingHorizontal: layout.gutter, paddingTop: space[3], paddingBottom: insets.bottom + space[3] }} testID="opd-must-fill-save-bar">
            <View style={{ maxWidth: 640, width: "100%", alignSelf: "center" }}>
              <StepFooter bar={bar} />
            </View>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}
