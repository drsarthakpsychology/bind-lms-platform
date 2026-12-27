import { useLocalSearchParams } from "expo-router";
import { pushOnce } from "@/api/prefetch";
import { openLink } from "@/lib/open";
import { Mail, MessageCircle, Phone } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { Button, Chips, Field, Row, RowList, RowsSkeleton, screenList, Sheet, T, FilterRow, filterGroup } from "@/ds";
import { EmptyState, ListRow, Screen, SlotRows, Locked } from "../ui";
import { useLastAnswer } from "@/api/choice";
import { messageOf } from "@/api/errors";
import { toast } from "@/ds/toast";
import { space, useTheme } from "@/theme";
import { adminCalls, useAdminAction, useEnquiries, usePeople, usePerson, useRefreshAdmin } from "../api";
import { emailReportLine } from "../safe";
import { PEOPLE_VIEWS, STAGE_LABEL, STAGES, type EmailPreview, type LoginLinkResult, type PeopleList, type PeopleView, type PersonRow, type StageId } from "../extra";
import { ago, callLink, day, followUpDate, followUpLine, inPeopleView, plural, whatsapp, type Tone } from "../format";
import { ActionBar, Check, Dot, Facts, Loaded, MoreMenu, Notice, OptionRow, Quiet, ScrollTabs, SearchBox, SelectRow, SmallButton, Status, SwipeRow, TabSwap, Tag } from "../kit";
import { openStudent } from "../nav";
import { useAdminRole } from "../role";
import { LinkSheet } from "./student";

export function stageTone(s: StageId): Tone {
  return s === "joined" ? "ok" : s === "new" ? "warn" : s === "no_reply" || s === "not_interested" ? "quiet" : "info";
}

/** Email several people, one email each (never one email with everyone in it). */
/**
 * Email people one by one: each gets their own email. Merge fields
 * ({first_name}, {name} ...) are filled for each person by the server; a
 * preview shows what one of them will get before anything is sent.
 */
export function ContactSheet({
  open,
  onClose,
  count,
  onSend,
  busy,
  mergeFields = [],
  allowance,
  preview,
}: {
  open: boolean;
  onClose: () => void;
  count: number;
  onSend: (subject: string, text: string) => void;
  busy?: boolean;
  mergeFields?: { key: string; label: string }[];
  allowance?: { configured: boolean; left: number; limit: number } | null;
  preview?: (subject: string, text: string) => Promise<EmailPreview>;
}) {
  const c = useTheme();
  const [subject, setSubject] = React.useState("");
  const [text, setText] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [shown, setShown] = React.useState<EmailPreview | null>(null);
  const [looking, setLooking] = React.useState(false);
  const later = allowance && allowance.configured ? Math.max(0, count - allowance.left) : 0;
  const check = () => {
    if (!subject.trim() || !text.trim()) {
      setError("Write a subject and a message.");
      return false;
    }
    setError(null);
    return true;
  };
  const look = async () => {
    if (!preview || !check()) return;
    setLooking(true);
    try {
      setShown(await preview(subject.trim(), text.trim()));
    } catch (e) {
      toast.show(messageOf(e));
    } finally {
      setLooking(false);
    }
  };
  return (
    <Sheet open={open} onClose={onClose} title={`Email ${plural(count, "person", "people")}`} testID="contact-sheet">
      <View style={{ gap: space[4] }}>
        <T v="small" tone="muted">
          {later ? `Each one gets their own email. ${plural(count - later, "goes", "go")} now; ${later} wait for tomorrow's allowance.` : "Each one gets their own email."}
        </T>
        {allowance && !allowance.configured ? <Notice tone="warn">Email is not set up on the server, so nothing can be sent yet.</Notice> : null}
        <Field label="Subject" value={subject} onChangeText={setSubject} maxLength={200} testID="contact-subject" />
        <Field label="Message" value={text} onChangeText={(t) => { setText(t); setShown(null); }} area error={error} maxLength={10000} testID="contact-text" />
        {mergeFields.length ? (
          <View style={{ gap: space[2] }}>
            <T v="caption" tone="muted">
              Tap to add a blank that is filled in for each person
            </T>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
              {mergeFields.map((m) => (
                <SmallButton key={m.key} label={m.label} onPress={() => { setText((t) => `${t}{${m.key}}`); setShown(null); }} testID={`merge-${m.key}`} />
              ))}
            </View>
          </View>
        ) : null}
        {shown ? (
          <View style={{ gap: space[1], padding: space[3], borderRadius: 10, borderWidth: 1, borderColor: c.cardLine }} testID="contact-preview">
            <T v="caption" tone="muted">
              {`To ${shown.to}`}
            </T>
            <T v="bodyStrong">{shown.subject}</T>
            <T v="small">{shown.text}</T>
            {shown.unknownFields.length ? (
              <T v="small" tone="danger">
                {`Not known: ${shown.unknownFields.map((f) => `{${f}}`).join(", ")}. Fix these before sending.`}
              </T>
            ) : null}
          </View>
        ) : null}
        {preview ? <Button kind="quiet" label="See what one person gets" busy={looking} onPress={() => look()} testID="contact-preview-btn" /> : null}
        <Button
          label={count > 1 ? `Send ${count} emails` : "Send"}
          busy={busy}
          testID="contact-send"
          onPress={() => {
            if (!check()) return;
            if (shown?.unknownFields.length) return setError("Some blanks are not known. Fix them first.");
            onSend(subject.trim(), text.trim());
          }}
        />
      </View>
    </Sheet>
  );
}

function PersonLine({ p, onPress }: { p: PersonRow; onPress: () => void }) {
  const follow = followUpLine(p.followUpAt);
  return <Row testID={`person-${p.key}`} title={p.name} meta={[follow, p.source, p.paid ? "Paid" : null].filter(Boolean).join(" · ") || p.email} trailing={<Status tone={stageTone(p.stage)}>{STAGE_LABEL[p.stage]}</Status>} onPress={onPress} />;
}

type Picked = { picked: Set<string>; setPicked: React.Dispatch<React.SetStateAction<Set<string>>>; sheet: "email" | "whatsapp" | null; setSheet: (s: "email" | "whatsapp" | null) => void };

function Pipeline({ initialView, picked, setPicked, sheet, setSheet }: { initialView: PeopleView } & Picked) {
  const { canWrite } = useAdminRole();
  const { run, busy } = useAdminAction();
  const [view, setView] = React.useState<PeopleView>(initialView);
  const [search, setSearch] = React.useState("");
  // The server searches: ask once typing pauses, not on every letter (each ask reads up to 500 people).
  const [asked, setAsked] = React.useState("");
  React.useEffect(() => {
    const t = setTimeout(() => setAsked(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);
  const q = usePeople(view, asked);
  const [wa, setWa] = React.useState<{ key: string; name: string; url: string | null }[] | null>(null);
  const contact = sheet === "email";
  const waText = sheet === "whatsapp";
  const setContact = (on: boolean) => setSheet(on ? "email" : null);
  const setWaText = (on: boolean) => setSheet(on ? "whatsapp" : null);
  // The filter, its counts and the notices stay while another view loads; the rows never do.
  const last = useLastAnswer(q.data);
  const isServer = (d: PeopleList) => !!d.counts && Object.keys(d.counts).length > 0;
  // The server counts every view. An older one does not: then only the rows here are counted, and only for the views they cover.
  const count = (v: PeopleView) => {
    if (last && isServer(last)) return last.counts?.[v] ?? 0;
    return q.data && (view === "all" || view === v) ? q.data.items.filter((p) => inPeopleView(p, v)).length : undefined;
  };
  return (
    <>
    {last ? (
      <>
        <FilterRow testID="people-filter" groups={[filterGroup({ label: "View", value: view, onChange: (v) => { setView(v); setPicked(new Set()); }, options: PEOPLE_VIEWS.map((v) => ({ id: v.id, name: v.label, count: count(v.id) })), testID: "people-view" })]}>
          <SearchBox value={search} onChange={setSearch} placeholder="Name, email or phone" label="Search people" testID="people-search" />
        </FilterRow>
        {last.waiting ? <Locked><Notice action={<SmallButton label="Open waiting emails" onPress={() => pushOnce("/admin/messages?tab=waiting")} />}>
            {`${plural(last.waiting, "email")} waiting.`}
          </Notice></Locked> : null}
        {last.paymentReady === false ? <Quiet>Mark paid needs a database update first. See the System page.</Quiet> : null}
      </>
    ) : null}
    <Loaded q={q} soon what="the list" skeleton={<RowsSkeleton rows={6} />}>
      {(d) => {
        // The server filters by view and search; an older answer without counts is filtered here.
        const needle = asked.toLowerCase();
        const shown = isServer(d) ? d.items : d.items.filter((p) => inPeopleView(p, view) && (!needle || `${p.name} ${p.email} ${p.phone ?? ""}`.toLowerCase().includes(needle)));
        const all = shown.length > 0 && shown.every((p) => picked.has(p.key));
        return (
          <>
            {shown.length ? (
              <View style={{ gap: space[1] }}>
                <Locked><View style={{ flexDirection: "row", alignItems: "center", marginLeft: -space[2] }}>
                    <Check on={all} onPress={() => setPicked(all ? new Set() : new Set(shown.map((p) => p.key)))} label="Select everyone shown" testID="people-all" />
                    <T v="small" tone="muted" num>
                      {plural(shown.length, "person", "people")}
                    </T>
                  </View></Locked>
                <SlotRows
                  list={screenList<PersonRow>({
                    data: shown,
                    keyOf: (p) => p.key,
                    typeOf: () => (canWrite ? "pick" : "plain"),
                    render: (p, i) => (
                      <ListRow index={i}>
                        {canWrite ? (
                          <SelectRow
                            on={picked.has(p.key)}
                            label={`Select ${p.name}`}
                            onToggle={() =>
                              setPicked((s) => {
                                const n = new Set(s);
                                if (n.has(p.key)) n.delete(p.key);
                                else n.add(p.key);
                                return n;
                              })
                            }
                          >
                            <SwipeRow key={p.key} enabled={!p.paid} action={{ label: "Mark paid", onPress: () => void run("mark-paid", () => adminCalls.markPaid(p.key, true), { done: `${p.name} marked as paid` }) }} testID={`swipe-${p.key}`}>
                              <PersonLine p={p} onPress={() => pushOnce(`/admin/person/${encodeURIComponent(p.key)}`)} />
                            </SwipeRow>
                          </SelectRow>
                        ) : (
                          <PersonLine p={p} onPress={() => pushOnce(`/admin/person/${encodeURIComponent(p.key)}`)} />
                        )}
                      </ListRow>
                    ),
                  })}
                />
              </View>
            ) : (
              <EmptyState mood="empty" title="Nobody here" body={view === "all" ? "People who enquire show here." : "No one is in this view right now."} />
            )}
            <ContactSheet
              open={contact}
              onClose={() => setContact(false)}
              count={picked.size}
              busy={busy === "contact"}
              mergeFields={d.mergeFields}
              allowance={d.allowance}
              onSend={(subject, text) =>
                void run("contact", () => adminCalls.contactPeople({ keys: [...picked], subject, text }), { done: emailReportLine }).then((r) => {
                  if (r) {
                    setContact(false);
                    setPicked(new Set());
                  }
                })
              }
            />
            <WhatsAppSheet
              open={waText}
              count={picked.size}
              busy={busy === "contact"}
              onClose={() => setWaText(false)}
              onMake={(text) =>
                void run("contact", () => adminCalls.whatsappPeople([...picked], text), { tag: "contact" }).then((links) => {
                  if (links) {
                    setWaText(false);
                    setWa(links);
                  }
                })
              }
            />
            <Sheet open={!!wa} onClose={() => setWa(null)} title="Open each chat" testID="wa-links">
              <View style={{ gap: space[2] }}>
                <T v="small" tone="muted">
                  Each opens WhatsApp with the message ready. Press send there.
                </T>
                <RowList>
                  {(wa ?? []).map((l) => (
                    <Row key={l.key} title={l.name} meta={l.url ? "Open in WhatsApp" : "No usable number"} onPress={l.url ? () => void openLink(l.url!) : undefined} testID={`wa-${l.key}`} />
                  ))}
                </RowList>
              </View>
            </Sheet>
          </>
        );
      }}
    </Loaded>
    </>
  );
}

/** WhatsApp a picked group: one message, with {first_name} filled for each. */
function WhatsAppSheet({ open, count, busy, onClose, onMake }: { open: boolean; count: number; busy?: boolean; onClose: () => void; onMake: (text: string) => void }) {
  const [text, setText] = React.useState("Hi {first_name}, ");
  const [error, setError] = React.useState<string | null>(null);
  return (
    <Sheet open={open} onClose={onClose} title={`WhatsApp ${plural(count, "person", "people")}`} testID="wa-sheet">
      <View style={{ gap: space[4] }}>
        <Field label="Message" value={text} onChangeText={setText} area error={error} maxLength={2000} hint="{first_name} becomes each person's first name." testID="wa-text" />
        <Button
          label="Make the links"
          busy={busy}
          testID="wa-make"
          onPress={() => {
            if (!text.trim()) return setError("Write the message first.");
            setError(null);
            onMake(text.trim());
          }}
        />
      </View>
    </Sheet>
  );
}

function Enquiries() {
  const q = useEnquiries();
  return (
    <Loaded q={q} soon what="enquiries" skeleton={<RowsSkeleton rows={4} />}>
      {(d) =>
        d.items.length ? (
          <RowList>
            {d.items.map((e) => (
              <Row key={e.id} testID={`enquiry-${e.id}`} unread={!e.answered} title={e.name} meta={`${ago(e.at)}${e.source ? ` · ${e.source}` : ""} · ${e.message}`} trailing={<Status tone={e.answered ? "quiet" : "warn"}>{e.answered ? "Answered" : "New"}</Status>} onPress={() => pushOnce(`/admin/person/${encodeURIComponent(e.personKey)}`)} />
            ))}
          </RowList>
        ) : (
          <EmptyState mood="empty" title="No enquiries" body="People who fill the enquiry form show here, newest first." />
        )
      }
    </Loaded>
  );
}

/** Enquiries: who to contact next. Quick views, search, and email several at once. */
export function AdminPeopleScreen() {
  const c = useTheme();
  const params = useLocalSearchParams<{ tab?: string; view?: string }>();
  // Picked people and their action bar live here, so the bar is the pinned footer (it sat under the whole list).
  const [picked, setPicked] = React.useState<Set<string>>(new Set());
  const [sheet, setSheet] = React.useState<"email" | "whatsapp" | null>(null);
  const [tab, setTab] = React.useState<"pipeline" | "enquiries">(params.tab === "enquiries" ? "enquiries" : "pipeline");
  const { refresh, refreshing } = useRefreshAdmin();
  const initialView = (PEOPLE_VIEWS.some((v) => v.id === params.view) ? params.view : "all") as PeopleView;
  return (
    <Screen
      listSlot
      title="Enquiries"
      testID="admin-people"
      gap={space[4]}
      onRefresh={refresh}
      refreshing={refreshing}
      footer={
        tab === "pipeline" && picked.size ? (
          <ActionBar count={picked.size} onClear={() => setPicked(new Set())} testID="people-bar" noun="people">
            <SmallButton label="Email them" icon={<Mail size={18} color={c.ink} />} onPress={() => setSheet("email")} testID="people-email" />
            <SmallButton label="WhatsApp" icon={<MessageCircle size={18} color={c.ink} />} onPress={() => setSheet("whatsapp")} testID="people-whatsapp" />
          </ActionBar>
        ) : undefined
      }
    >
      <ScrollTabs
        tabs={[
          { id: "pipeline" as const, name: "Everyone" },
          { id: "enquiries" as const, name: "Form messages" },
        ]}
        value={tab}
        onChange={setTab}
      />
      <TabSwap tabs={[{ id: "pipeline" as const }, { id: "enquiries" as const }]} value={tab} gap={space[4]}>
        {tab === "pipeline" ? <Pipeline initialView={initialView} picked={picked} setPicked={setPicked} sheet={sheet} setSheet={setSheet} /> : <Enquiries />}
      </TabSwap>
    </Screen>
  );
}

const FOLLOW = [
  { id: "keep", name: "Keep as it is", days: null },
  { id: "none", name: "No follow-up", days: null },
  { id: "1", name: "Tomorrow", days: 1 },
  { id: "3", name: "In 3 days", days: 3 },
  { id: "7", name: "Next week", days: 7 },
] as const;

/** The rarer things to do with a person, once each. */
function PersonMenu({ p, invite, unpay }: { p: { email: string; name: string; isStudent: boolean; invitedAt: string | null; paid: boolean }; invite: () => unknown; unpay: () => unknown }) {
  const { canWrite } = useAdminRole();
  return (
    <MoreMenu
      title={p.name}
      label={`More for ${p.name}`}
      testID="person-more"
      items={[
        !!p.email && { label: "Email", meta: p.email, onPress: () => openLink(`mailto:${p.email}`), testID: "person-email" },
        canWrite && !p.isStudent && !!p.email && { label: p.invitedAt ? "Send the invitation again" : "Send an invitation", meta: "A link to set up their account", onPress: invite, testID: "person-invite" },
        canWrite && p.paid && { label: "Mark not paid", danger: true, onPress: unpay, testID: "person-unpaid" },
      ]}
    />
  );
}

/** One person: contact them, move them along, write a note. The timeline is the page. */
export function AdminPersonScreen() {
  const c = useTheme();
  const { key = "" } = useLocalSearchParams<{ key: string }>();
  const q = usePerson(String(key));
  const { canWrite } = useAdminRole();
  const { run, busy } = useAdminAction();
  const [stageOpen, setStageOpen] = React.useState(false);
  const [stage, setStage] = React.useState<StageId | null>(null);
  const [follow, setFollow] = React.useState<(typeof FOLLOW)[number]["id"]>("none");
  const [noteOpen, setNoteOpen] = React.useState(false);
  const [note, setNote] = React.useState("");
  const [noteError, setNoteError] = React.useState<string | null>(null);
  const [link, setLink] = React.useState<LoginLinkResult | null>(null);
  const icon = { size: 18, color: c.ink };
  return (
    <Screen title={q.data?.name ?? "Person"} testID="admin-person" right={q.data ? <PersonMenu p={q.data} invite={() => run("invite", () => adminCalls.invite(q.data!.key, q.data!.name), { done: `Invitation sent to ${q.data!.name}` }).then((x) => x && setLink(x))} unpay={() => run("mark-paid", () => adminCalls.markPaid(q.data!.key, false), { done: "Marked as not paid" })} /> : undefined} gap={space[5]} onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      <Loaded q={q} soon what="this person" skeleton={<RowsSkeleton rows={6} />}>
        {(p) => (
          <>
            <View style={{ gap: space[2] }}>
              <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: space[3], rowGap: space[1] }}>
                <Status tone={stageTone(p.stage)}>{STAGE_LABEL[p.stage]}</Status>
                {p.paid ? <Tag>Paid</Tag> : null}
                {p.isStudent ? <Tag>Student</Tag> : null}
                {followUpLine(p.followUpAt) ? (
                  <T v="small" tone="muted">
                    {followUpLine(p.followUpAt)}
                  </T>
                ) : null}
              </View>
            </View>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
              {p.whatsappUrl || p.phone ? <SmallButton label="WhatsApp" icon={<MessageCircle {...icon} />} onPress={() => void openLink(p.whatsappUrl ?? whatsapp(p.phone!))} testID="person-whatsapp" /> : null}
              {p.phone ? <SmallButton label="Call" icon={<Phone {...icon} />} onPress={() => void openLink(callLink(p.phone!))} /> : null}
              {p.studentId ? <SmallButton label="Open student" onPress={() => openStudent(p.studentId!)} /> : null}
            </View>
            <Locked><View style={{ gap: space[2] }}>
                <T v="h3">Next step</T>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
                  <SmallButton
                    label="Change where they are"
                    testID="person-stage"
                    onPress={() => {
                      setStage(p.stage);
                      setFollow(p.followUpAt ? "keep" : "none");
                      setStageOpen(true);
                    }}
                  />
                  <SmallButton label="Add a note" testID="person-note" onPress={() => setNoteOpen(true)} />
                  {p.paid ? null : <SmallButton label="Mark paid" testID="person-paid" busy={busy === "mark-paid"} onPress={() => run("mark-paid", () => adminCalls.markPaid(p.key, true), { done: "Marked as paid" })} />}
                </View>
              </View></Locked>
            <View style={{ gap: space[3] }}>
              <T v="h3">Timeline</T>
              {p.timeline.length ? (
                <RowList>
                  {p.timeline.map((t, i) => (
                    <Row key={i} icon={<Dot tone={t.tone} />} title={t.title} meta={[t.body, ago(t.at)].filter(Boolean).join(" · ")} />
                  ))}
                </RowList>
              ) : (
                <Quiet>Nothing yet.</Quiet>
              )}
            </View>
            <View style={{ gap: space[3] }}>
              <T v="h3">Details</T>
              <Facts items={[{ label: "Email", value: p.email || "No email. Ask for it first" }, { label: "Phone", value: p.phone ? (p.phone.startsWith("+") ? p.phone : `+91 ${p.phone}`) : "Not given" }, ...p.facts, ...(p.invitedAt ? [{ label: "Invited", value: day(p.invitedAt) }] : []), ...(p.paidAt ? [{ label: "Paid", value: `${day(p.paidAt)}${p.paidAmount ? `, ${p.paidAmount}` : ""}` }] : [])]} />
            </View>

            <Sheet open={stageOpen} onClose={() => setStageOpen(false)} title="Where are they now?" testID="stage-sheet">
              <View style={{ gap: space[4] }}>
                <View accessibilityRole="radiogroup">
                  {STAGES.map((s) => (
                    <OptionRow key={s.id} label={s.label} on={stage === s.id} onPress={() => setStage(s.id)} testID={`stage-${s.id}`} />
                  ))}
                </View>
                <View style={{ gap: space[1] }}>
                  <T v="small" tone="muted">
                    Follow up
                  </T>
                  <Chips label="Follow up" value={follow} onChange={setFollow} options={FOLLOW.filter((f) => f.id !== "keep" || p.followUpAt).map((f) => ({ id: f.id, name: f.id === "keep" ? (followUpLine(p.followUpAt) ?? f.name) : f.name }))} />
                </View>
                <Button
                  label="Save"
                  busy={busy === "move-stage"}
                  testID="stage-save"
                  onPress={() => {
                    // "Keep" sends nothing, so moving the stage never clears a follow-up date.
                    const days = FOLLOW.find((f) => f.id === follow)?.days ?? null;
                    const followUpAt = follow === "keep" ? undefined : days ? followUpDate(days) : null;
                    void run("move-stage", () => adminCalls.moveStage(p.key, { stage: stage ?? p.stage, followUpAt }), { done: `Moved to ${STAGE_LABEL[stage ?? p.stage]}` }).then((r) => r && setStageOpen(false));
                  }}
                />
              </View>
            </Sheet>
            <Sheet open={noteOpen} onClose={() => setNoteOpen(false)} title="Add a note" testID="note-sheet">
              <View style={{ gap: space[4] }}>
                <Field label="Note" value={note} onChangeText={setNote} area error={noteError} maxLength={2000} testID="note-text" />
                <Button
                  label="Save note"
                  busy={busy === "note"}
                  testID="note-save"
                  onPress={() => {
                    if (!note.trim()) return setNoteError("Write the note first.");
                    setNoteError(null);
                    void run("note", () => adminCalls.note(p.key, note.trim()), { done: "Note saved" }).then((r) => {
                      if (r) {
                        setNote("");
                        setNoteOpen(false);
                      }
                    });
                  }}
                />
              </View>
            </Sheet>
            <LinkSheet title="Invitation sent" link={link} name={p.name} mobile={p.phone} onClose={() => setLink(null)} />
          </>
        )}
      </Loaded>
    </Screen>
  );
}
