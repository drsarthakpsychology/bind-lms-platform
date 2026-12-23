import { useQueryClient } from "@tanstack/react-query";
import { go, pushOnce } from "@/api/prefetch";

import { Award, BellRing, BookOpenCheck, CircleHelp, MonitorSmartphone, ShieldCheck, ClipboardList, FileCheck, Flag, FlaskConical, Gauge, GraduationCap, KeyRound, LogOut, MailWarning, Megaphone, MessageCircleQuestion, Microscope, Radar, Settings, ToggleRight, Trophy, UserX, Users } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { messageOf } from "@/api/errors";
import { session } from "@/auth";
import { IconDot, Row, RowList, RowsSkeleton, SwitchRow, T } from "@/ds";
import { toast } from "@/ds/toast";
import { space, useTheme } from "@/theme";
import { adminCalls, useAdminDoubts, usePushPrefs, useSubmissions } from "../api";
import type { AdminPushPrefs } from "../extra";
import { Avatar, ConfirmSheet, Loaded } from "../kit";
import { ADMIN_PUSH } from "../push";
import { isWaiting } from "./doubts";
import { useAdminRole } from "../role";
import { startViewAs } from "../view-as";
import { useTestMode } from "../test-mode";
import { useFailedEmails, useSwitches, useWallReports } from "../live";
import { Group, Panel, Screen } from "../ui";

/**
 * More: everything the admin runs that is not a tab, grouped by the job it
 * does. Messages and queues first (they have counts), then records, then the
 * controls, then this phone and the account.
 */
export function AdminMoreScreen() {
  const c = useTheme();
  const me = session.store.use((s) => s.me);
  const { roleLabel, canWrite } = useAdminRole();
  const failed = useFailedEmails();
  const wall = useWallReports();
  const switches = useSwitches();
  const waiting = useAdminDoubts("");
  const toGrade = useSubmissions("pending");
  const test = useTestMode() === "admin";
  const [out, setOut] = React.useState(false);
  const n = (x: number | undefined) => (x ? String(x) : undefined);
  const open = switches.data ? switches.data.flatMap((g) => g.items).filter((f) => f.state === "unlocked").length : null;
  return (
    <Screen tab title="More" testID="admin-more">
      <Panel style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
        <Avatar name={me?.name ?? me?.email ?? "A"} size={48} />
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <T v="h3">{me?.name || "Admin"}</T>
          {me?.email ? (
            <T v="small" tone="muted">
              {me.email}
            </T>
          ) : null}
          <T v="caption" tone="muted" testID="more-role">
            {roleLabel}
          </T>
        </View>
      </Panel>
      <Group title="Messages and queues">
        <Panel rows>
          <Row title="Announcements" meta="Send a notice, and see who opened it" icon={<IconDot icon={Megaphone} />} onPress={() => pushOnce("/admin/messages")} testID="more-messages" />
          <Row title="Doubts and concerns" meta="Questions and private worries students sent" icon={<IconDot icon={MessageCircleQuestion} />} trailing={n(waiting.data?.items.filter(isWaiting).length)} onPress={() => pushOnce("/admin/doubts")} testID="more-doubts" />
          <Row title="Reported doubts" meta="Doubts and answers students reported" icon={<IconDot icon={Flag} />} trailing={n(wall.data?.length)} onPress={() => pushOnce("/admin/wall-reports")} testID="more-wall" />
          <Row title="Failed emails" meta="Emails that did not arrive, and why" icon={<IconDot icon={MailWarning} />} trailing={n(failed.data?.items.length)} onPress={() => pushOnce("/admin/failed-emails")} testID="more-failed" />
          <Row title="Assignments to mark" meta="Work students handed in" icon={<IconDot icon={FileCheck} />} trailing={n(toGrade.data?.pending)} onPress={() => pushOnce("/admin/review")} testID="more-review" />
        </Panel>
      </Group>
      <Group title="Records">
        <Panel rows>
          <Row title="Cohorts" meta="Make or change a cohort, and see who is in it" icon={<IconDot icon={Users} />} onPress={() => pushOnce("/admin/cohorts")} testID="more-cohorts" />
          <Row title="Lessons" meta="Hide, lock or unlock each lecture" icon={<IconDot icon={BookOpenCheck} />} onPress={() => pushOnce("/admin/lessons")} testID="more-lessons" />
          <Row title="Enquiries" meta="People who asked about joining, and who to contact next" icon={<IconDot icon={Radar} />} onPress={() => pushOnce("/admin/people")} testID="more-people" />
          <Row title="Forms" meta="Answers, and email who answered" icon={<IconDot icon={ClipboardList} />} onPress={() => pushOnce("/admin/forms")} testID="more-forms" />
          <Row title="Certificates" meta="Give certificates and badges, and see the ones given" icon={<IconDot icon={Award} />} onPress={() => pushOnce("/admin/certificates")} testID="more-certificates" />
          <Row title="Letters, certificates, data" meta="What students asked for" icon={<IconDot icon={FileCheck} />} onPress={() => pushOnce("/admin/course-requests")} testID="more-course-requests" />
          <Row title="Leaderboard" meta="Student points, by cohort" icon={<IconDot icon={Trophy} />} onPress={() => pushOnce("/admin/leaderboard")} testID="more-leaderboards" />
          <Row title="Lab work" meta="Who did each practical, their numbers and reports" icon={<IconDot icon={Microscope} />} onPress={() => pushOnce("/admin/lab")} testID="more-lab" />
        </Panel>
      </Group>
      {/* View-only admins cannot change admins, add or remove anyone: the whole group is not offered. */}
      {canWrite ? (
        <Group title="People" testID="more-people-tools">
          <Panel rows>
            <Row title="Admins" meta="Who can use the admin side, and what they may change" icon={<IconDot icon={ShieldCheck} />} onPress={() => pushOnce("/admin/admins")} testID="more-admins" />
            <Row title="Add students" meta="Give new students an account and a cohort" icon={<IconDot icon={Users} />} onPress={() => pushOnce("/admin/students/new")} testID="more-add-students" />
            <Row title="End a student or batch" meta="Keep the records or delete everything, and reopen" icon={<IconDot icon={UserX} />} onPress={() => pushOnce("/admin/remove")} testID="more-remove" />
          </Panel>
        </Group>
      ) : null}
      <Group title="Controls">
        <Panel rows>
          <Row title="Features for students" meta="Choose what students can see and open" icon={<IconDot icon={ToggleRight} />} trailing={open === null ? undefined : `${open} open`} onPress={() => pushOnce("/admin/switches")} testID="more-switches" />
          <Row title="Access for many" meta="Open or close parts of VIBHA for a whole cohort" icon={<IconDot icon={KeyRound} />} onPress={() => pushOnce("/admin/access")} testID="more-access" />
          <Row title="Test mode" meta="Try the student side safely, as a hidden test student" icon={<IconDot icon={FlaskConical} />} trailing={test ? "On" : "Off"} onPress={() => pushOnce("/admin/test-mode")} testID="more-test-mode" />
          <Row title="System" meta="Keys for outside helpers, database updates, and how full storage is" icon={<IconDot icon={Gauge} />} onPress={() => pushOnce("/admin/system")} testID="more-system" />
        </Panel>
      </Group>
      <Group title="This phone">
        <Panel rows>
          <Row title="Admin alerts" meta="New doubts and enquiries, as notifications" icon={<IconDot icon={BellRing} />} onPress={() => pushOnce("/admin/alerts")} testID="more-alerts" />
          <Row title="Devices signed in" meta="See where you are signed in, and sign out the others" icon={<IconDot icon={MonitorSmartphone} />} onPress={() => pushOnce("/admin/devices")} testID="more-devices" />
          <Row title="Settings" icon={<IconDot icon={Settings} />} onPress={() => pushOnce("/settings")} testID="more-settings" />
          <Row title="Help" icon={<IconDot icon={CircleHelp} />} onPress={() => pushOnce("/help")} />
        </Panel>
      </Group>
      <Group title="Account">
        <Panel rows>
          <Row title="View as student" meta="See VIBHA the way students see it" icon={<IconDot icon={GraduationCap} />} onPress={startViewAs} testID="more-view-as" />
          <Row title="Log out" danger icon={<LogOut size={20} color={c.danger} />} chevron={false} onPress={() => setOut(true)} testID="more-logout" />
        </Panel>
      </Group>
      <ConfirmSheet open={out} onClose={() => setOut(false)} title="Log out?" body="You will need your email and password to come back in." confirm="Log out" danger onConfirm={() => void session.signOut()} testID="confirm-logout" />
    </Screen>
  );
}

/** Which admin notices come to this phone. Each admin chooses their own. */
export function AdminAlertsScreen() {
  const q = usePushPrefs();
  const qc = useQueryClient();
  const set = async (p: Partial<AdminPushPrefs>) => {
    qc.setQueryData<AdminPushPrefs>(["admin", "push-prefs", ""], (prev) => (prev ? { ...prev, ...p } : prev));
    try {
      await adminCalls.pushPrefs(p);
    } catch (e) {
      toast.show(messageOf(e));
      void q.refetch();
    }
  };
  return (
    <Screen title="Admin alerts" testID="admin-alerts" lead="Sent to this phone as notifications. A tap opens the right screen.">
      <Loaded q={q} soon what="alerts" skeleton={<RowsSkeleton rows={3} />}>
        {(p) => (
          <Panel rows>
            {/* Falling behind has no sender on the server yet, so it is not offered. */}
            {(Object.keys(ADMIN_PUSH) as (keyof typeof ADMIN_PUSH)[]).filter((k) => k !== "falling_behind").map((k) => (
              <SwitchRow key={k} title={ADMIN_PUSH[k].title} meta={ADMIN_PUSH[k].about} value={p[ADMIN_PUSH[k].pref]} onChange={(v) => void set({ [ADMIN_PUSH[k].pref]: v })} testID={`alert-${k}`} />
            ))}
          </Panel>
        )}
      </Loaded>
    </Screen>
  );
}
