import * as React from "react";

import type { NotificationPrefs, ReminderPrefs, Settings } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { keys, queryClient, useMe, useSettings } from "@/api/queries";
import { api } from "@/auth";
import { openPhoneSettings, usePermission } from "@/lib/permissions";
import { Card, Group, Load, Quiet, Row, say, Screen, T, TimeField, Toggle } from "@/next/kit";
import { disablePush, enablePush, setStudyReminder, usePushProblem } from "@/push";

const ON: ReminderPrefs = { opdDay: true, sessionSoon: true, scanOut: true, caseLog: true, leaveLow: true };
const CLINIC: { key: keyof ReminderPrefs; title: string; sub: string }[] = [
  { key: "opdDay", title: "OPD today", sub: "In the morning" },
  { key: "sessionSoon", title: "It starts soon", sub: "30 minutes before a session or OPD" },
  { key: "scanOut", title: "When did you leave?", sub: "Once, after a session" },
  { key: "caseLog", title: "Send your papers", sub: "In the evening, if they are missing" },
  { key: "leaveLow", title: "You can miss only 1 more", sub: "Once, when it happens" },
];
type Patch = Partial<Omit<NotificationPrefs, "reminders">> & { reminders?: Partial<ReminderPrefs> };

/** What reaches me. Everything is on; each kind can be switched off at once, and jumps back when it did not work. */
export function NoticesPage() {
  const q = useSettings();
  const me = useMe().data;
  const problem = usePushProblem();
  const allowed = usePermission("notifications");
  const blocked = allowed.state === "blocked" || problem === "denied";
  const cannot = problem !== null && problem !== "web";
  const save = async (was: NotificationPrefs, patch: Patch) => {
    const before = queryClient.getQueryData<Settings>(keys.settings);
    if (before) queryClient.setQueryData<Settings>(keys.settings, { ...before, notifications: { ...before.notifications, ...patch, reminders: { ...ON, ...before.notifications.reminders, ...patch.reminders } } });
    try {
      if (patch.push === true && (await enablePush()) === "denied") say("This phone blocks VIBHA notices. Open the phone’s settings.");
      if (patch.push === false) await disablePush();
      const reminder = patch.studyReminder !== undefined || patch.studyReminderTime !== undefined;
      const saved = await api.put<NotificationPrefs>("/notifications/preferences", reminder && was.studyReminderBy ? { ...patch, studyReminderBy: "server" } : patch);
      if (reminder) await setStudyReminder((patch.studyReminder ?? was.studyReminder) && saved?.studyReminderBy !== "server", patch.studyReminderTime ?? was.studyReminderTime);
    } catch (e) {
      if (before) queryClient.setQueryData(keys.settings, before);
      say(messageOf(e));
    }
  };
  const student = !me?.access?.lecturesOnly;
  return (
    <Screen title={q.data ? (q.data.notifications.push && !cannot ? "Notices are on" : "Notices are off") : "Notices"} back="/settings" onRefresh={() => q.refetch()} testID="notices">
      {blocked ? (
        <Card tone="careful" gap={12}>
          <T v="h3">This phone blocks VIBHA notices</T>
          <T>Without them you miss a cancelled OPD or a changed time.</T>
          <Quiet icon="settings" onPress={openPhoneSettings}>
            Open the phone’s settings
          </Quiet>
        </Card>
      ) : null}
      <Load q={q} what="your notices">
        {(d) => {
          const p = d.notifications;
          const on = p.push && !cannot;
          const r = { ...ON, ...p.reminders };
          return (
            <>
              <Row icon="bell" title="Notices on this phone" sub="All of them, with sound" end={<Toggle on={on} off={cannot} onChange={(push) => void save(p, { push })} label="Notices on this phone" testID="notice-push" />} />
              <Group title="From VIBHA">
                <Row title="Messages" sub="Changes, news, answers from Kavya" end={<Toggle on={p.messages} off={!on} onChange={(messages) => void save(p, { messages })} label="Messages" />} />
                <Row title="Answers to my doubts" end={<Toggle on={p.doubtReplies} off={!on} onChange={(doubtReplies) => void save(p, { doubtReplies })} label="Answers to my doubts" />} />
                <Row title="Badges and certificates" end={<Toggle on={p.achievements} off={!on} onChange={(achievements) => void save(p, { achievements })} label="Badges and certificates" />} />
              </Group>
              {student ? (
                <Group title="Around the clinic">
                  {CLINIC.map((x) => (
                    <Row key={x.key} title={x.title} sub={x.sub} end={<Toggle on={r[x.key]} off={!on} onChange={(v) => void save(p, { reminders: { [x.key]: v } })} label={x.title} testID={`notice-${x.key}`} />} />
                  ))}
                </Group>
              ) : null}
              <Group title="A nudge to study">
                <Row title="Once a day" sub="Only when you have not studied yet" end={<Toggle on={p.studyReminder} off={!on} onChange={(studyReminder) => void save(p, { studyReminder })} label="A nudge to study once a day" testID="notice-study" />} />
                {p.studyReminder ? <TimeField label="At" value={p.studyReminderTime} onChange={(studyReminderTime: string) => void save(p, { studyReminderTime })} /> : null}
              </Group>
            </>
          );
        }}
      </Load>
    </Screen>
  );
}
