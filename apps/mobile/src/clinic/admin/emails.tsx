import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { Quiet, SmallButton } from "@/admin/kit";
import { guarded, useAdminRole } from "@/admin/role";
import { ControlSwitch, Group, Panel } from "@/admin/ui";
import { Button, Field, Row, Sheet, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { space } from "@/theme";
import { timeLabel } from "../logic";
import type { Board } from "../plan";
import { boardCalls, useOpdEmails } from "../plan-api";
import { EmailWordsPanel } from "./email-words";
import { LineRow, Pills, Stepper } from "./kit";

/**
 * The OPD emails of a cohort, on the board (same settings as the website):
 * the schedule email every few days (it lists each student's next OPD days),
 * the "your OPD days changed" email for changes within 2 days, and a test of
 * either, filled with one student's days, to me or to a test account, and
 * the words, send time and audience of the schedule email (./email-words).
 * An older server without these settings: nothing shows.
 */

export const CHANGE_NOT_READY = "Starts once the OPD pairs and emails database update is run.";

/** The line under the schedule email switch. */
export function scheduleLine(e: Pick<W.ClinicOpdEmailReminders, "enabled" | "everyDays" | "sendTime">): string {
  if (!e.enabled) return "Off.";
  const every = e.everyDays === 1 ? "Every day" : `Every ${e.everyDays} days`;
  return `${every} at ${timeLabel(e.sendTime)}. Each lists the student's next OPD days.`;
}

/** The line under the changed days switch. */
export function changeLine(e: Pick<W.ClinicOpdEmailReminders, "changeEmails" | "changeEmailsReady">): string {
  if (e.changeEmailsReady === false && !e.changeEmails) return CHANGE_NOT_READY;
  return e.changeEmails ? "On. A student gets one when a day is added or taken away for today or the next 2 days." : "Off. Changes show in the app only.";
}

export function OpdEmails({ b, canAct }: { b: Board; canAct: boolean }) {
  const q = useOpdEmails();
  const e = q.data;
  if (!e) return null;
  return <Body key={`${e.cohortId}-${e.everyDays}`} b={b} e={e} canAct={canAct} />;
}

function Body({ b, e, canAct }: { b: Board; e: W.ClinicOpdEmailReminders; canAct: boolean }) {
  const qc = useQueryClient();
  const { role } = useAdminRole();
  const [busy, setBusy] = React.useState<string | null>(null);
  const [every, setEvery] = React.useState(e.everyDays);
  const [testing, setTesting] = React.useState(false);
  const refresh = () => void qc.invalidateQueries({ queryKey: ["admin"] });
  async function save(tag: string, body: Omit<W.ClinicOpdEmailRemindersBody, "cohortId">): Promise<Awaited<ReturnType<typeof boardCalls.saveEmails>> | null> {
    const r = await guarded(role, "clinic", async () => {
      setBusy(tag);
      try {
        const x = await boardCalls.saveEmails({ cohortId: b.cohortId, ...body });
        haptic.success();
        return x;
      } catch (err) {
        haptic.warn();
        toast.show(messageOf(err));
        return null;
      } finally {
        setBusy(null);
        refresh();
      }
    });
    return r ?? null;
  }
  const flip = (field: "enabled" | "changeEmails", next: boolean, words: (on: boolean) => string, undoing = false) => {
    void save(field, { [field]: next }).then((r) => {
      if (!r) return;
      toast.show(undoing ? `Undone. ${words(next)}` : words(next), undoing ? undefined : { action: { label: "Undo", onPress: () => flip(field, !next, words, true) } });
    });
  };
  const changeKnown = e.changeEmails !== undefined || e.changeEmailsReady !== undefined;
  return (
    <Group title="Emails to students" testID="board-emails">
      <Panel style={{ gap: space[2] }}>
        {canAct ? (
          <ControlSwitch title="Schedule email" meta={scheduleLine(e)} value={e.enabled} onChange={(v) => busy || flip("enabled", v, (on) => (on ? "Schedule emails on." : "Schedule emails off."))} testID="board-emails-schedule" />
        ) : (
          <Row title="Schedule email" meta={scheduleLine(e)} testID="board-emails-schedule" />
        )}
        {canAct ? (
          <LineRow label="Every how many days" meta="1 to 14. 7 is once a week.">
            <Stepper value={every} onChange={setEvery} min={1} max={14} label="Every how many days" testID="board-emails-every" />
          </LineRow>
        ) : null}
        {canAct && every !== e.everyDays ? (
          <View style={{ alignItems: "flex-start" }}>
            <SmallButton label={`Save: every ${every === 1 ? "day" : `${every} days`}`} busy={busy === "every"} onPress={() => save("every", { everyDays: every }).then((r) => r && toast.show(`Saved. ${scheduleLine(r)}`))} testID="board-emails-every-save" />
          </View>
        ) : null}
        {changeKnown ? (
          canAct ? (
            <ControlSwitch
              title="Email when OPD days change at short notice"
              meta={changeLine(e)}
              value={!!e.changeEmails}
              onChange={(v) => {
                if (busy) return;
                if (v && e.changeEmailsReady === false) return toast.show(CHANGE_NOT_READY);
                flip("changeEmails", v, (on) => (on ? "Changed days emails on." : "Changed days emails off."));
              }}
              testID="board-emails-change"
            />
          ) : (
            <Row title="Email when OPD days change at short notice" meta={changeLine(e)} testID="board-emails-change" />
          )
        ) : null}
        {canAct ? (
          <View style={{ alignItems: "flex-start" }}>
            <SmallButton label="Send a test" onPress={() => setTesting(true)} testID="board-emails-test" />
          </View>
        ) : null}
      </Panel>
      <EmailWordsPanel
        key={`${e.sendTime}|${e.audience}|${e.subject}|${e.body}`}
        e={e}
        canAct={canAct}
        busy={busy === "words"}
        onSave={(body, undo) =>
          void save("words", body).then((r) => r && toast.show("Email saved.", { action: { label: "Undo", onPress: () => void save("words", undo).then((x) => x && toast.show("Undone. The email is as it was.")) } }))
        }
      />
      {testing ? <TestSheet b={b} changeKnown={changeKnown} busy={busy === "test"} onClose={() => setTesting(false)} onSend={(body) => save("test", { ...body, test: true })} /> : null}
    </Group>
  );
}

type TestBody = Pick<W.ClinicOpdEmailRemindersBody, "testKind" | "testAs" | "testTo">;

function TestSheet({ b, changeKnown, busy, onClose, onSend }: { b: Board; changeKnown: boolean; busy: boolean; onClose: () => void; onSend: (body: TestBody) => Promise<{ test?: { sent: boolean; reason: string | null } } | null> }) {
  const [kind, setKind] = React.useState<"schedule" | "change">("schedule");
  const [to, setTo] = React.useState<"me" | "student">("me");
  const [as, setAs] = React.useState<W.ClinicOpdBoardRow | null>(null);
  const [text, setText] = React.useState("");
  const t = text.trim().toLowerCase();
  const matches = t ? b.rows.filter((r) => (r.name ?? "").toLowerCase().includes(t) || (r.roll ?? "").toLowerCase().includes(t)).slice(0, 6) : [];
  const send = async () => {
    if (to === "student" && !as) return toast.show("Pick the test student to send it to.");
    const r = await onSend({ ...(changeKnown ? { testKind: kind } : {}), ...(as ? { testAs: as.userId } : {}), testTo: to });
    if (!r) return;
    if (r.test?.sent) {
      toast.show(to === "student" ? "Sent. The test email is on its way to that student." : "Sent. A test email is on its way to you.");
      onClose();
    } else toast.show(`The test was not sent: ${r.test?.reason ?? "try again in a minute."}`);
  };
  return (
    <Sheet open onClose={onClose} title="Send a test email" testID="board-emails-test-sheet">
      <View style={{ gap: space[4] }}>
        {changeKnown ? (
          <Pills
            label="Which email"
            value={kind}
            onChange={setKind}
            options={[
              { id: "schedule", name: "Schedule" },
              { id: "change", name: "Days changed" },
            ]}
            testID="board-emails-test-kind"
          />
        ) : null}
        <View style={{ gap: space[2] }}>
          <T v="caption" tone="muted">
            With the days of
          </T>
          {as ? (
            <Row title={as.name ?? "Student"} meta={as.roll ?? undefined} trailing="Change" onPress={() => setAs(null)} testID="board-emails-test-as" />
          ) : (
            <>
              <Field label="Roll number or name" hint="Leave empty to see it as yourself." value={text} onChangeText={setText} autoCapitalize="none" autoCorrect={false} testID="board-emails-test-find" />
              {matches.length ? (
                <Panel rows>
                  {matches.map((r) => (
                    <Row
                      key={r.userId}
                      title={r.name ?? "Student"}
                      meta={r.roll ?? undefined}
                      onPress={() => {
                        setAs(r);
                        setText("");
                      }}
                      testID={`board-emails-test-pick-${r.userId}`}
                    />
                  ))}
                </Panel>
              ) : t ? (
                <Quiet>No student matches.</Quiet>
              ) : null}
            </>
          )}
        </View>
        <Pills
          label="Send the test to"
          value={to}
          onChange={setTo}
          options={[
            { id: "me", name: "Me" },
            { id: "student", name: "That student" },
          ]}
          testID="board-emails-test-to"
        />
        {to === "student" ? (
          <T v="small" tone="muted">
            Only a test account can get it.
          </T>
        ) : null}
        <Button label="Send test" busy={busy} onPress={() => void send()} testID="board-emails-test-send" />
      </View>
    </Sheet>
  );
}
