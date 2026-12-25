import { useQueryClient } from "@tanstack/react-query";
import { pushOnce } from "@/api/prefetch";

import { PhoneCall, Activity, Award, BellRing, CircleHelp, ClipboardList, FileCheck, FlaskConical, Gauge, GraduationCap, LogOut, Mail, MailWarning, MessageCircleQuestion, MonitorSmartphone, Radar, Settings, ShieldCheck, ToggleRight, Users, UserX } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { messageOf } from "@/api/errors";
import { session } from "@/auth";
import { IconDot, Row, RowsSkeleton, SwitchRow, T } from "@/ds";
import { toast } from "@/ds/toast";
import { space, useTheme } from "@/theme";
import { adminCalls, useAdminDoubts, usePushPrefs } from "../api";
import type { AdminPushPrefs } from "../extra";
import { Avatar, ConfirmSheet, Loaded } from "../kit";
import { ADMIN_PUSH } from "../push";
import { useAdminCalls } from "@/calls/api";
import { isWaiting } from "./doubts";
import { useAdminRole } from "../role";
import { startViewAs } from "../view-as";
import { useTestMode } from "../test-mode";
import { useFailedEmails, useSwitches, useWallReports } from "../live";
import { Group, Panel, Screen } from "../ui";

/**
 * More: the places that are not a tab: Messages, Admissions, the rarer student
 * jobs, Settings, and the account. Each thing is here once; what a tab already
 * holds (adding students, courses, tasks to check) is not repeated.
 */
export function AdminMoreScreen() {
  const c = useTheme();
  const me = session.store.use((s) => s.me);
  const { roleLabel, canWrite } = useAdminRole();
  const failed = useFailedEmails();
  const wall = useWallReports();
  const switches = useSwitches();
  const waiting = useAdminDoubts("");
  const calls = useAdminCalls();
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
      <Group title="Messages">
        <Panel rows>
          <Row title="Messages" meta="Your inbox, and what you sent" icon={<IconDot icon={Mail} />} onPress={() => pushOnce("/admin/messages")} testID="more-messages" />
          <Row title="Nudge students" meta="PDFs, assignments, attendance or anything" icon={<IconDot icon={PhoneCall} />} onPress={() => pushOnce("/admin/nudge")} testID="more-nudge" />
          <Row title="Calls" meta="Calls students booked, and your hours" icon={<IconDot icon={PhoneCall} />} trailing={n((calls.data?.toMark.length ?? 0) + (calls.data?.upcoming.length ?? 0))} onPress={() => pushOnce("/admin/calls")} testID="more-calls" />
          <Row title="Doubts and concerns" meta="Questions, private worries and reports" icon={<IconDot icon={MessageCircleQuestion} />} trailing={n((waiting.data?.items.filter(isWaiting).length ?? 0) + (wall.data?.length ?? 0))} onPress={() => pushOnce("/admin/doubts")} testID="more-doubts" />
          {failed.data?.items.length ? <Row title="Failed emails" meta="Emails that did not arrive, and why" icon={<IconDot icon={MailWarning} />} trailing={n(failed.data?.items.length)} onPress={() => pushOnce("/admin/failed-emails")} testID="more-failed" /> : null}
        </Panel>
      </Group>
      <Group title="Admissions">
        <Panel rows>
          <Row title="Enquiries" meta="People who asked about joining, and who to contact next" icon={<IconDot icon={Radar} />} onPress={() => pushOnce("/admin/people")} testID="more-people" />
          <Row title="Forms" meta="Answers, and email who answered" icon={<IconDot icon={ClipboardList} />} onPress={() => pushOnce("/admin/forms")} testID="more-forms" />
        </Panel>
      </Group>
      <Group title="Students" testID="more-people-tools">
        <Panel rows>
          <Row title="Batches" meta="Make or change a batch, and see who is in it" icon={<IconDot icon={Users} />} onPress={() => pushOnce("/admin/cohorts")} testID="more-cohorts" />
          <Row title="Activity" meta="Who is on VIBHA, and who is falling behind" icon={<IconDot icon={Activity} />} onPress={() => pushOnce("/admin/activity")} testID="more-activity" />
          <Row title="Certificates" meta="Give certificates and badges, and see the ones given" icon={<IconDot icon={Award} />} onPress={() => pushOnce("/admin/certificates")} testID="more-certificates" />
          <Row title="Letters, certificates, data" meta="What students asked for" icon={<IconDot icon={FileCheck} />} onPress={() => pushOnce("/admin/course-requests")} testID="more-course-requests" />
          {/* View-only admins cannot add or remove anyone: not offered. */}
          {canWrite ? <Row title="Ended, and asked to delete" meta="Reopen someone, or answer a request to delete an account" icon={<IconDot icon={UserX} />} onPress={() => pushOnce("/admin/remove")} testID="more-remove" /> : null}
        </Panel>
      </Group>
      <Group title="Settings">
        <Panel rows>
          <Row title="What students can open" meta="Choose what students can see and open" icon={<IconDot icon={ToggleRight} />} trailing={open === null ? undefined : `${open} open`} onPress={() => pushOnce("/admin/switches")} testID="more-switches" />
          <Row title="Admin alerts" meta="Which notices come to this phone" icon={<IconDot icon={BellRing} />} onPress={() => pushOnce("/admin/alerts")} testID="more-alerts" />
          <Row title="For the technical side" meta="Admins, test mode, devices, system" icon={<IconDot icon={Gauge} />} trailing={test ? "Test mode is on" : undefined} onPress={() => pushOnce("/admin/technical" as never)} testID="more-technical" />
          <Row title="This phone" meta="Look, text size, PIN, notifications" icon={<IconDot icon={Settings} />} onPress={() => pushOnce("/settings")} testID="more-settings" />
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

/** The rare, technical places, behind one row of More. */
export function AdminTechnicalScreen() {
  const { canWrite } = useAdminRole();
  const test = useTestMode() === "admin";
  return (
    <Screen title="For the technical side" testID="admin-technical">
      <Group title="People and devices">
        <Panel rows>
          {canWrite ? <Row title="Admins" meta="Who can use the admin side, and what they may change" icon={<IconDot icon={ShieldCheck} />} onPress={() => pushOnce("/admin/admins")} testID="more-admins" /> : null}
          <Row title="Devices signed in" meta="See where you are signed in, and sign out the others" icon={<IconDot icon={MonitorSmartphone} />} onPress={() => pushOnce("/admin/devices")} testID="more-devices" />
        </Panel>
      </Group>
      <Group title="The platform">
        <Panel rows>
          <Row title="Test mode" meta="Try the student side safely, as a hidden test student" icon={<IconDot icon={FlaskConical} />} trailing={test ? "On" : "Off"} onPress={() => pushOnce("/admin/test-mode")} testID="more-test-mode" />
          <Row title="System" meta="Support keys, database updates, and how full storage is" icon={<IconDot icon={Gauge} />} onPress={() => pushOnce("/admin/system")} testID="more-system" />
        </Panel>
      </Group>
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
            {(Object.keys(ADMIN_PUSH) as (keyof typeof ADMIN_PUSH)[]).map((k) => (
              <SwitchRow key={k} title={ADMIN_PUSH[k].title} meta={ADMIN_PUSH[k].about} value={p[ADMIN_PUSH[k].pref]} onChange={(v) => void set({ [ADMIN_PUSH[k].pref]: v })} testID={`alert-${k}`} />
            ))}
          </Panel>
        )}
      </Loaded>
    </Screen>
  );
}
