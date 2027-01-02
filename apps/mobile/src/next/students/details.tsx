import * as Clipboard from "expo-clipboard";
import * as React from "react";

import { teamNumberLine } from "@/admin/format";
import { ApiFailure, messageOf } from "@/api/errors";
import type * as S from "../api/students";
import { has, patchStudents, studentsApi, useBatchList, useCanWrite, useStudent } from "../api/students";
import { Beside, BlueCard, Button, Card, changed, confirmed, DateField, dayWords, Field, Group, Load, Notice, open, Panel, PhotoPicker, Quiet, Round, Row, say, Screen, T, Toggle, type IconName } from "../kit";
import { firstOf, readyWords } from "./logic";
import { MovePanel } from "./list";
import { call, mail, write } from "./open";
import { act, LookOnly, MenuPanel, studentAt, useId } from "./parts";

type What = "name" | "email" | "mobile" | "roll" | "city" | "study" | "work" | "firstDay";
const FIELD: Record<What, { label: string; type?: "email" | "phone" }> = { name: { label: "Name" }, email: { label: "Email", type: "email" }, mobile: { label: "Mobile", type: "phone" }, roll: { label: "Roll number" }, city: { label: "City" }, study: { label: "Study" }, work: { label: "Work" }, firstDay: { label: "First day" } };

/** S6. Reach them and get them in. */
export default function DetailsPage() {
  const id = useId();
  const q = useStudent(id);
  const may = useCanWrite();
  const batches = useBatchList();
  const [panel, setPanel] = React.useState<"dots" | "photo" | "move" | "contact" | null>(null);
  const [edit, setEdit] = React.useState<What | null>(null);
  const p = q.data;
  const line = (d: S.StudentPage, icon: IconName, what: What, value: string | null | undefined, empty = "Not known yet") => <Row key={what} icon={icon} title={FIELD[what].label} sub={value || empty} onPress={may ? () => setEdit(what) : undefined} testID={`edit-${what}`} />;
  return (
    <>
      <Screen title="Details and login" over={p?.name} back={studentAt(id)} onRefresh={q.refetch} side={p && may ? <Round icon="more" label="More" onPress={() => setPanel("dots")} testID="details-dots" /> : undefined} testID="student-details">
        <LookOnly />
        <Load q={q} skeleton="card" what="the details">
          {(d) => (
            <>
              <Login p={d} may={may} />
              {d.phone ? (
                <Card gap={10}>
                  <T v="bold">{d.phone.name}</T>
                  <T tone="soft">{`${d.phone.used ? `Phone changed ${d.phone.used === 1 ? "once" : `${d.phone.used} times`} this month` : "Phone not changed this month"}, ${d.phone.limit} allowed.${d.phone.again ? ` The next change is possible on ${dayWords(d.phone.again)}.` : ""}`}</T>
                  {may ? (
                    <Quiet icon="phone" onPress={() => void act(() => studentsApi.allowPhone(d.id), { done: `${firstOf(d.name)} can change the phone once more`, changes: "student.edit" })} testID="allow-phone">
                      Allow one more change
                    </Quiet>
                  ) : null}
                </Card>
              ) : null}
              <Group title="Reach them">
                <Row icon="phone" title={d.mobile ?? "No mobile number"} sub={d.mobile ? "WhatsApp or call" : "Add it, so you can call"} onPress={d.mobile ? () => setPanel("contact") : may ? () => setEdit("mobile") : undefined} testID="mobile" />
                {d.teamNumber ? <Row icon="people" title="The OPD team sees the number" sub={teamNumberLine(d.teamNumber, !!d.mobile)} end={<Toggle on={!d.teamNumber.hidden} off={!may} label="The OPD team sees the number" onChange={(on) => void act(() => studentsApi.teamNumber(d.id, !on), { done: on ? `${firstOf(d.name)} sees the page about it first, then the team sees it` : "Hidden from the team", changes: "student.edit" })} testID="team-number" />} /> : null}
                <Row icon="mail" title={d.email} sub={d.fixes.includes("mail") ? "Emails come back from here" : "They sign in with this"} onPress={may ? () => setEdit("email") : () => mail(d.email)} testID="edit-email" />
              </Group>
              <Group title="Course">
                <Row icon="people" title="Batch" sub={d.batches.map((b) => b.name).join(" and ") || "In no batch"} onPress={may && has("move") ? () => setPanel("move") : undefined} testID="edit-batch" />
                {has("firstDay") || d.firstDay ? <Row icon="calendar" title="First day" sub={d.firstDay ? dayWords(d.firstDay) : "The first day of the batch"} onPress={may && has("firstDay") ? () => setEdit("firstDay") : undefined} testID="edit-firstDay" /> : null}
                {d.lastDay ? <Row icon="clock" title="Can use VIBHA until" sub={dayWords(d.lastDay)} /> : null}
                <Row icon="lock" title="What they can open" sub={d.lecturesOnly ? "Lectures only" : "The full course"} to={`/admin/access?who=${d.id}`} />
              </Group>
              <Group title="About them">
                {line(d, "me", "name", d.name)}
                {line(d, "certificate", "roll", d.roll)}
                {d.about ? (
                  <>
                    {line(d, "map", "city", d.about.city)}
                    {line(d, "book", "study", d.about.study)}
                    {line(d, "bag", "work", d.about.work)}
                    {d.about.changed ? <T v="small">{d.about.changed}</T> : null}
                  </>
                ) : (
                  <T tone="soft">They have not filled in their details yet.</T>
                )}
              </Group>
            </>
          )}
        </Load>
      </Screen>
      {p ? (
        <>
          <MenuPanel
            open={panel === "dots"}
            onClose={() => setPanel(null)}
            title={p.name}
            items={[
              { icon: "camera", title: "Ask for a clearer photo", sub: "They are asked when they next open VIBHA", run: () => void act(() => studentsApi.askPhoto(p.id), { done: "They are asked at their next visit", changes: "student.edit" }) },
              { icon: "photo", title: "Change the photo", run: () => setPanel("photo") },
              has("askDetails") ? { icon: "pen", title: "Ask them to fill their details again", sub: "What they wrote before stays until then", run: () => void act(() => studentsApi.askDetails(p.id), { done: "They are asked at their next visit", changes: "student.edit" }) } : null,
            ]}
          />
          <MenuPanel open={panel === "contact"} onClose={() => setPanel(null)} title={p.mobile ?? ""} items={[{ icon: "phone", title: "Call", run: () => call(p.mobile!) }, { icon: "send", title: "WhatsApp", run: () => write(p.mobile!) }, { icon: "copy", title: "Copy the number", run: () => void Clipboard.setStringAsync(p.mobile!).then(() => say("Copied")) }, may ? { icon: "pen", title: "Change the number", run: () => setEdit("mobile") } : null]} />
          <Panel open={panel === "photo"} onClose={() => setPanel(null)} title="The photo">
            <PhotoPicker label={`Photo of ${p.name}`} why="The photo is shown to you, the partner and the team." value={p.photo} onPick={(x) => act(() => studentsApi.setPhoto(p.id, x.base64 ? `data:${x.mimeType};base64,${x.base64}` : x.uri), { done: "Saved", changes: "student.edit" })} />
          </Panel>
          <MovePanel open={panel === "move"} onClose={() => setPanel(null)} students={[p]} batches={batches.data ?? []} />
          {edit ? <EditPanel key={edit} p={p} what={edit} onClose={() => setEdit(null)} /> : null}
        </>
      ) : null}
    </>
  );
}

/** Where the login stands, and what gets them in. */
function Login({ p, may }: { p: S.StudentPage; may: boolean }) {
  const [url, setUrl] = React.useState<string | null>(null);
  if (p.login === "in" && p.state === "active")
    return <Row icon="check" tone="good" title={p.loginLine} sub={p.lastSeen ? "They have a password of their own" : undefined} />;
  if (p.state !== "active") return <Notice tone="careful" onPress={() => open(studentAt(p.id))} word="Open">{p.state === "paused" ? "Sign in is paused." : "This student has ended and cannot sign in."}</Notice>;
  const send = async (copy: boolean) => {
    const ok = await act(
      async () => {
        const r = await studentsApi.loginLinks([p.id]);
        if (!r.sent) throw new ApiFailure("server_error", "The email did not go. Try again later.", 500);
        setUrl(r.url);
        if (copy && r.url) await Clipboard.setStringAsync(readyWords.link(p.name, r.url));
      },
      { done: copy ? "Copied. Paste it in WhatsApp" : `Sent to ${p.email}`, changes: "student.edit" },
    );
    if (ok && copy && p.mobile) write(p.mobile);
    return ok;
  };
  return (
    <BlueCard icon="key" kind={p.loginLine} lead="The link works once, for 3 days. A new one stops the old one." testID="login">
      {may ? (
        <Beside min={8}>
          <Button icon="mail" needsNet done="Sent" onPress={() => send(false)} testID="send-link">
            Send login link
          </Button>
          {has("copyLink") ? <Quiet icon="copy" needsNet onPress={() => (url ? void Clipboard.setStringAsync(readyWords.link(p.name, url)).then(() => say("Copied")) : void send(true))} testID="copy-link">
            Copy for WhatsApp
          </Quiet> : null}
        </Beside>
      ) : null}
    </BlueCard>
  );
}

/** One field, what it changes, Save. */
function EditPanel({ p, what, onClose }: { p: S.StudentPage; what: What; onClose: () => void }) {
  const old = what === "name" ? p.name : what === "email" ? p.email : what === "mobile" ? (p.mobile ?? "") : what === "roll" ? (p.roll ?? "") : what === "firstDay" ? (p.firstDay ?? "") : (p.about?.[what] ?? "");
  const [v, setV] = React.useState(old);
  const [error, setError] = React.useState<string | null>(null);
  const first = firstOf(p.name);
  // As it stands now. Somebody else may save while this is open: then the server says so and nothing is written over.
  const [seen] = React.useState(() => studentsApi.detailsRev(p.id).catch(() => undefined));
  const note =
    what === "email"
      ? `${first} signs in with the new address from now on. Tell them.`
      : what === "firstDay" && v
        ? v < old
          ? "Sessions from this day on count for them."
          : `Nothing before ${dayWords(v)} counts for them.`
        : what === "mobile"
          ? "Their partner and you use this number."
          : null;
  const save = async () => {
    const t = v.trim();
    const digits = t.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
    if (what === "mobile" && t && digits.length !== 10) return void setError("Type the full mobile number, 10 digits.");
    if (what === "email" && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(t)) return void setError("This is not an email address yet.");
    if (what === "name" && !t) return void setError("Write the name.");
    const body = { [what]: what === "mobile" ? digits : t };
    if (what === "firstDay") {
      const ok = await confirmed({ policy: "student.firstDay", button: true, asked: true, word: `First day: ${dayWords(t, true)}`, note: "Sessions are counted again", run: () => studentsApi.save(p.id, body), changes: ["student.edit", "student.batch"] });
      if (ok) onClose();
      return ok;
    }
    try {
      const r = await studentsApi.save(p.id, body, await seen);
      if (what === "name" || what === "email" || what === "mobile" || what === "roll") patchStudents([p.id], { [what]: body[what] });
      changed("student.edit");
      say(r.note ?? "Saved");
      onClose();
      return true;
    } catch (e) {
      setError(messageOf(e));
      if (e instanceof ApiFailure && e.code === "conflict") changed("student.edit");
      return false;
    }
  };
  return (
    <Panel open onClose={onClose} title={FIELD[what].label} foot={<Button icon="check" off={v.trim() === old ? "Nothing changed" : false} onPress={save} testID="edit-save">Save</Button>}>
      {what === "firstDay" ? (
        <DateField label={`${first}’s first day`} value={v || null} onChange={setV} />
      ) : (
        <Field label={FIELD[what].label} value={v} onChange={(t) => (setV(t), setError(null))} type={FIELD[what].type} error={error} auto max={120} testID="edit-field" />
      )}
      {note ? <T tone="soft">{note}</T> : null}
    </Panel>
  );
}
