import { redirect } from "next/navigation";
import { requireAdmin, isSuperAdmin } from "@/lib/auth/guards";
import { WaitingPanel } from "./waiting-panel";
import { waitingSummary } from "@/lib/email/waiting";
import { FailedList, type FailedItem } from "./failed-list";
import { NotifyTab } from "./notify-tab";
import { loadNotifyBatches } from "@/lib/notify/send";
import { explainFailure } from "@/lib/email/pace";
import { EMAIL_TEMPLATES } from "@/lib/email/templates";
import { ComposeTab } from "./compose-tab";
import { MailKeys, InboundControls } from "./mail-client";
import { loadOpenFailures } from "@/lib/email/failed";
import { createAdminClient } from "@/lib/supabase/server";
import { allRowsIn } from "@/lib/db/all-rows";
import { pageAllResult } from "@/lib/db/counts";
import { LoadError } from "../_v2/kit";
import { personKey } from "@/lib/crm/people";
import { AlertTriangle, Archive, ArrowLeft, Bell, Clock, Inbox, PenSquare, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { keepQuery } from "@/lib/admin/queue";
import { FilterBar, type FilterSelect } from "@/components/admin/filter-bar";
import { readFlags } from "@/lib/flags";
import { uiV2For } from "@/lib/ui/v2";
import { MailV2 } from "../_v2/mail";
import type { TalkLater } from "@/lib/app-api/contract-today";
import { clinicDb } from "@/lib/clinic/db";
import { nowMs } from "@/lib/crm/stages";
import { laterLine, myTalkLater, talkUntil } from "@/lib/today/later";

export const dynamic = "force-dynamic";


/** Send waiting emails can take a few minutes on a full day. */
export const maxDuration = 300;

// Logins moved to Students → Logins (one home for account and login state).
const FOLDERS = [
  { id: "inbox", label: "Inbox", icon: Inbox },
  { id: "archived", label: "Archived", icon: Archive },
  { id: "notify", label: "Notifications", icon: Bell },
  { id: "waiting", label: "Waiting", icon: Clock },
  { id: "sent", label: "Sent", icon: Send },
  { id: "failed", label: "Failed", icon: AlertTriangle },
] as const;
/** The most replies one list shows. */
const SHOWN = 300;
type Folder = (typeof FOLDERS)[number]["id"] | "compose";

const when = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
    : "Not yet";

type SentRow = {
  id: string;
  recipient: string;
  name: string | null;
  subject: string;
  template_id: string | null;
  status: string;
  error_reason: string | null;
  sent_at: string | null;
  created_at: string;
  body_text: string | null;
  delivered_at: string | null;
  opened_at: string | null;
  clicked_at: string | null;
  bounced_at: string | null;
};
type InRow = {
  id: string;
  from_email: string;
  from_name: string | null;
  subject: string | null;
  body_text: string | null;
  received_at: string;
  read_at: string | null;
  archived_at: string | null;
};

/** One word for where a sent email got to (the Status filter). */
function sentStatusKey(r: SentRow): string {
  if (r.status === "failed") return "failed";
  if (r.bounced_at) return "bounced";
  if (r.clicked_at) return "clicked";
  if (r.opened_at) return "opened";
  if (r.delivered_at) return "delivered";
  return "sent";
}

const SENT_STATUS = [
  { value: "delivered", label: "Delivered" },
  { value: "opened", label: "Opened" },
  { value: "clicked", label: "Clicked" },
  { value: "not-opened", label: "Not opened" },
  { value: "bounced", label: "Bounced" },
];
const KINDS = [
  { value: "login", label: "Login emails" },
  { value: "notification", label: "Notifications" },
  { value: "nudge", label: "Nudges" },
  { value: "reply", label: "Replies" },
  { value: "doubt", label: "Doubt answered" },
  { value: "other", label: "Other emails" },
];
function kindOf(template: string | null): string {
  if (template === "credential") return "login";
  if (template === "notification" || template === "nudge" || template === "reply") return template;
  if (template === "doubt-answered") return "doubt";
  return "other";
}
const SENT_SELECTS: FilterSelect[] = [
  { param: "status", label: "Status", allLabel: "Any status", options: SENT_STATUS },
  { param: "kind", label: "Type", allLabel: "All types", options: KINDS },
];
const INBOX_SELECTS: FilterSelect[] = [
  { param: "read", label: "Read or unread", allLabel: "Read and unread", options: [{ value: "unread", label: "Unread" }, { value: "read", label: "Read" }] },
];

function sentStatus(r: SentRow): { label: string; cls: string } {
  if (r.status === "failed") return { label: "Failed", cls: "border-destructive bg-status-alert-bg text-status-alert-fg" };
  if (r.bounced_at) return { label: "Bounced", cls: "border-destructive bg-status-alert-bg text-status-alert-fg" };
  if (r.clicked_at) return { label: "Clicked", cls: "border-foreground bg-primary text-primary-foreground" };
  if (r.opened_at) return { label: "Opened", cls: "border-foreground bg-primary text-primary-foreground" };
  if (r.delivered_at) return { label: "Delivered", cls: "border-foreground bg-card text-link" };
  return { label: "Sent", cls: "border-foreground/30 bg-muted" };
}

/**
 * /admin/emails: Mail, laid out like Gmail: folders on the left, a dense
 * list in the middle, the open email on the right (full screen on phones).
 * Inbox = replies (Resend inbound), Archived = replies put away, Sent = everything we sent with its
 * delivered / opened / bounced status, Logins = account setup links,
 * Failed = sends to retry. Keys: C compose · J/K move · E archive · U back.
 */
export default async function MailPage({
  searchParams,
}: {
  searchParams: Promise<{ folder?: string; tab?: string; id?: string; to?: string; title?: string; text?: string; q?: string; status?: string; kind?: string; read?: string }>;
}) {
  // Defence in depth: layouts don't re-render on every navigation, so the page
  // re-checks admin itself before reading data.
  const adminProfile = await requireAdmin();
  if (!adminProfile) redirect("/dashboard");
  const sp = await searchParams;
  const legacy = sp.tab === "credentials" ? "logins" : sp.tab === "compose" ? "compose" : sp.tab === "sent" ? "sent" : undefined;
  const raw = sp.folder ?? legacy ?? "inbox";
  if (raw === "logins") redirect("/admin/students/logins");
  const folder: Folder = (["inbox", "archived", "notify", "waiting", "sent", "failed", "compose"] as const).includes(raw as Folder) ? (raw as Folder) : "inbox";
  const canWrite = isSuperAdmin(adminProfile);
  // Sending is Super Admin only: a View Admin's compose form could only fail.
  if (folder === "compose" && !canWrite) redirect("/admin/emails");
  // One email opens with the search and filters of its list, and Back has them still.
  const keepMail = keepQuery({ q: sp.q, status: sp.status, kind: sp.kind, read: sp.read }).replace("?", "&");
  const q = (sp.q ?? "").trim().toLowerCase().slice(0, 100);

  const admin = createAdminClient();
  const [{ count: unread }, failuresRead, waiting] = await Promise.all([
    admin.from("email_inbound").select("id", { count: "exact", head: true }).is("read_at", null).is("archived_at", null),
    loadOpenFailures<SentRow>(admin, 300, { strict: true }).catch((e: unknown) => {
      console.error("admin emails: failed", e instanceof Error ? e.message : e);
      return null;
    }),
    waitingSummary(admin),
  ]);
  const failures = failuresRead ?? [];
  let listFailed = folder === "failed" && !failuresRead;
  // Not counted is not zero: no number then.
  const failedCount = failuresRead ? failuresRead.length : null;

  let sent: SentRow[] = [];
  if (folder === "sent" || folder === "failed") {
    let rows: SentRow[] = failures;
    if (folder === "sent") {
      const { data, error } = await admin
        .from("email_sends")
        .select("id, recipient, name, subject, template_id, status, error_reason, sent_at, created_at, body_text, delivered_at, opened_at, clicked_at, bounced_at")
        .eq("status", "sent")
        .order("created_at", { ascending: false })
        .limit(300);
      if (error) listFailed = true;
      rows = (data ?? []) as SentRow[];
    }
    const st = folder === "sent" && SENT_STATUS.some((o) => o.value === sp.status) ? sp.status : null;
    const kind = folder === "sent" && KINDS.some((o) => o.value === sp.kind) ? sp.kind : null;
    sent = rows.filter(
      (r) =>
        (!q || `${r.recipient} ${r.name ?? ""} ${r.subject}`.toLowerCase().includes(q)) &&
        (!st || sentStatusKey(r) === st || (st === "not-opened" && !r.opened_at && !r.clicked_at && !r.bounced_at)) &&
        (!kind || kindOf(r.template_id) === kind),
    );
  }

  let inbox: InRow[] = [];
  let aside: TalkLater[] = [];
  const now = nowMs();
  const replies = folder === "inbox" || folder === "archived";
  let more = 0;
  if (replies) {
    if (folder === "inbox") aside = await myTalkLater(clinicDb(), adminProfile.id, now);
    // Archived: every one of them, without the words of each, so a search finds an old one too.
    const { data, error } =
      folder === "archived"
        ? await pageAllResult<Omit<InRow, "body_text">>(() => admin.from("email_inbound").select("id, from_email, from_name, subject, received_at, read_at, archived_at").not("archived_at", "is", null).order("received_at", { ascending: false }).order("id")).then((r) => ({ data: r.rows?.map((x): InRow => ({ ...x, body_text: null })) ?? null, error: r.error }))
        : await admin
            .from("email_inbound")
            .select("id, from_email, from_name, subject, body_text, received_at, read_at, archived_at")
            .is("archived_at", null)
            .order("received_at", { ascending: false })
            .limit(300);
    if (error) {
      console.error("admin emails:", folder, error.message);
      listFailed = true;
    }
    const read = sp.read === "unread" || sp.read === "read" ? sp.read : null;
    inbox = ((data ?? []) as InRow[]).filter(
      (r) => (!q || `${r.from_email} ${r.from_name ?? ""} ${r.subject ?? ""}`.toLowerCase().includes(q)) && (!read || (read === "unread" ? !r.read_at : Boolean(r.read_at))),
    );
    more = Math.max(0, inbox.length - SHOWN);
    inbox = inbox.slice(0, SHOWN);
  }

  const laterOf = (r: InRow) => {
    const until = talkUntil(aside, `email:${r.id}`, r.received_at);
    return until ? laterLine(until, now) : undefined;
  };
  const openSent = sp.id && (folder === "sent" || folder === "failed") ? sent.find((r) => r.id === sp.id) : undefined;
  let openIn: InRow | undefined;
  let openFailed = false;
  if (sp.id && replies) {
    // The archived list carries no words, so that email is read by itself.
    openIn = folder === "inbox" ? inbox.find((r) => r.id === sp.id) : undefined;
    if (!openIn) {
      const { data, error } = await admin.from("email_inbound").select("id, from_email, from_name, subject, body_text, received_at, read_at, archived_at").eq("id", sp.id).maybeSingle();
      openFailed = Boolean(error);
      openIn = (data as InRow) ?? undefined;
    }
  }
  let failedItems: FailedItem[] = [];
  if (folder === "failed") {
    // How many times each (person, subject) has failed, cleared ones included.
    const recips = [...new Set(failures.map((f) => f.recipient))];
    const { data: hist } = recips.length
      ? await allRowsIn<{ recipient: string; subject: string }>(recips.slice(0, 500), (chunk) =>
          admin.from("email_sends").select("id, recipient, subject").eq("status", "failed").in("recipient", chunk).order("id"),
        )
      : { data: [] as { recipient: string; subject: string }[] };
    const tries = new Map<string, number>();
    for (const h of hist ?? []) tries.set(`${String(h.recipient).toLowerCase()}|${h.subject}`, (tries.get(`${String(h.recipient).toLowerCase()}|${h.subject}`) ?? 0) + 1);
    const { data: copies, error: noHtmlCol } = failures.length
      ? await admin.from("email_sends").select("id, html").in("id", failures.slice(0, 500).map((f) => f.id))
      : { data: [] as { id: string; html: string | null }[], error: null };
    const hasHtml = new Set((noHtmlCol ? [] : (copies ?? [])).filter((c) => c.html).map((c) => c.id as string));
    failedItems = sent.map((f) => {
      const ex = explainFailure(f.error_reason);
      const kind = f.template_id === "credential" ? "Login email" : f.template_id === "nudge" ? "Nudge" : f.template_id === "notification" ? "Notification" : "Email";
      return {
        id: f.id,
        recipient: f.recipient,
        name: f.name,
        subject: f.subject,
        kindLabel: kind,
        reason: ex.words,
        reasonKind: ex.kind,
        retryNow: ex.retryNow,
        attempts: Math.max(1, tries.get(`${f.recipient.toLowerCase()}|${f.subject}`) ?? 1),
        lastTry: when(f.created_at),
        canResend: f.template_id === "credential" || Boolean(f.body_text) || hasHtml.has(f.id),
      };
    });
  }
  const notify = folder === "notify" ? await loadNotifyBatches() : null;

  const reading = Boolean(openSent || openIn);
  const listFolder = replies || folder === "sent" || (folder === "failed" && Boolean(openSent));

  const emptyInbox = folder === "archived" ? "Nothing archived. Emails you archive land here." : "No replies yet. When someone replies to an email you sent, it lands here.";
  const listNotes = (
    <>
      {openFailed ? <LoadError what="this email" /> : null}
      {more ? <p className="type-small text-muted-foreground">The newest {SHOWN} are shown. Search to find one of the {more} older ones.</p> : null}
    </>
  );
  const COULD_NOT = folder === "inbox" ? "the replies" : folder === "archived" ? "the archived emails" : folder === "failed" ? "the failed emails" : "the sent emails";

  const counts: Record<string, number | null> = { inbox: unread ?? null, waiting: waiting.waiting, failed: failedCount };

  if (uiV2For(await readFlags(), adminProfile.role)) {
    const tone = (r: SentRow) => (r.status === "failed" || r.bounced_at ? "alert" : r.clicked_at || r.opened_at ? "ok" : r.delivered_at ? "info" : "quiet") as "alert" | "ok" | "info" | "quiet";
    const panel =
      folder === "compose" ? (
        <ComposeTab
          v2
          viewerId={adminProfile.id}
          adminEmail={adminProfile?.email ?? ""}
          initialTo={sp.to ? sp.to.split(",").filter(Boolean) : []}
          templates={EMAIL_TEMPLATES.map((t) => ({ id: t.id, label: t.label, defaultSubject: t.defaultSubject, hint: t.hint }))}
        />
      ) : folder === "notify" ? (
        <NotifyTab v2 batches={notify?.batches ?? []} ready={notify?.ready ?? false} canWrite={canWrite} initialTo={sp.to ? sp.to.split(",").filter(Boolean) : []} initialTitle={sp.title?.slice(0, 140) ?? ""} initialText={sp.text?.slice(0, 1000) ?? ""} />
      ) : folder === "waiting" ? (
        <WaitingPanel data={waiting} canWrite={canWrite} />
      ) : folder === "failed" && listFailed ? (
        <LoadError what={COULD_NOT} />
      ) : folder === "failed" && !openSent ? (
        <FailedList v2 items={failedItems} canWrite={canWrite} />
      ) : undefined;
    return (
      <MailV2
        folder={folder}
        folders={FOLDERS.map((f) => ({ id: f.id, label: f.label }))}
        counts={counts}
        keys={<MailKeys folder={folder === "compose" ? "inbox" : folder} />}
        panel={panel}
        canCompose={canWrite}
        filter={
          listFolder ? (
            <FilterBar
              v2
              key={folder}
              search={{ label: `Search ${folder}`, placeholder: `Search ${folder}` }}
              selects={replies ? INBOX_SELECTS : folder === "sent" ? SENT_SELECTS : []}
            />
          ) : undefined
        }
        notes={listNotes}
        failed={listFailed ? COULD_NOT : undefined}
        emptyText={replies ? emptyInbox : folder === "failed" ? "Nothing failed. Good." : "Nothing sent yet."}
        list={
          replies
            ? inbox.map((r) => ({ id: r.id, href: `/admin/emails?folder=${folder}${keepMail}&id=${r.id}`, who: r.from_name || r.from_email, subject: r.subject ?? "(no subject)", preview: r.body_text?.slice(0, 120), when: laterOf(r) ?? when(r.received_at), unread: !r.read_at }))
            : sent.map((r) => ({ id: r.id, href: `/admin/emails?folder=${folder}${keepMail}&id=${r.id}`, who: r.name || r.recipient, subject: r.subject, when: when(r.sent_at ?? r.created_at), status: { label: sentStatus(r).label, tone: tone(r) } }))
        }
        openId={openIn?.id ?? openSent?.id}
        open={
          openIn
            ? {
                subject: openIn.subject ?? "(no subject)",
                lead: "From",
                who: openIn.from_name ?? openIn.from_email,
                address: openIn.from_email,
                when: when(openIn.received_at),
                peopleHref: `/admin/people/${personKey(openIn.from_email)}`,
                body: openIn.body_text ?? "(No text version, open it in Resend.)",
                backHref: `/admin/emails?folder=${folder}${keepMail}`,
                backLabel: folder === "archived" ? "Archived" : "Inbox",
                controls: <InboundControls id={openIn.id} archived={Boolean(openIn.archived_at)} unread={!openIn.read_at} backHref={`/admin/emails?folder=${folder}${keepMail}`} />,
              }
            : openSent
              ? {
                  subject: openSent.subject,
                  lead: "To",
                  who: openSent.name ?? openSent.recipient,
                  address: openSent.recipient,
                  peopleHref: `/admin/people/${personKey(openSent.recipient)}`,
                  steps: [
                    { label: "Sent", value: openSent.sent_at ? when(openSent.sent_at) : null },
                    { label: "Delivered", value: openSent.delivered_at ? when(openSent.delivered_at) : null },
                    { label: "Opened", value: openSent.opened_at ? when(openSent.opened_at) : null },
                    { label: openSent.bounced_at ? "Bounced" : "Clicked", value: (openSent.bounced_at ?? openSent.clicked_at) ? when(openSent.bounced_at ?? openSent.clicked_at) : null },
                  ],
                  error: openSent.error_reason,
                  body: openSent.body_text ?? (openSent.template_id === "credential" ? "Account setup email (the link is secret, so its text isn't kept)." : "No copy of this email was kept."),
                  backHref: `/admin/emails?folder=${folder}${keepMail}`,
                  backLabel: folder === "failed" ? "Failed" : "Sent",
                }
              : null
        }
      />
    );
  }

  return (
    <div className="-mx-4 -my-6 pb-24 sm:-mx-6 lg:-mx-10 lg:-my-8 lg:pb-0">
      <MailKeys folder={folder === "compose" ? "inbox" : folder} />
      <div className="grid min-h-[calc(100dvh-var(--top-h)-4.5rem)] grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr] lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:grid-rows-1">
        {/* Folder rail (a chip row on phones) */}
        <nav aria-label="Mail folders" className="border-b-2 border-foreground/10 bg-card p-3 lg:border-r-2 lg:border-b-0 lg:border-foreground lg:p-4">
          {canWrite ? <Link
            href="/admin/emails?folder=compose"
            className="mb-3 hidden h-12 items-center justify-center gap-2 rounded-2xl border-2 border-foreground bg-primary text-sm font-bold text-primary-foreground hard-shadow-sm transition-transform hover:-translate-y-0.5 lg:flex"
          >
            <PenSquare className="size-4" aria-hidden /> Compose
            <kbd className="rounded border border-current px-1 font-mono text-[0.65rem]">C</kbd>
          </Link> : null}
          <ul className="flex gap-1 overflow-x-auto [scrollbar-width:none] lg:flex-col">
            {FOLDERS.map((f) => {
              const Icon = f.icon;
              const active = folder === f.id;
              const n = counts[f.id];
              return (
                <li key={f.id} className="shrink-0">
                  <Link
                    href={`/admin/emails?folder=${f.id}`}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-10 items-center gap-2 rounded-full px-3 text-sm font-bold transition-colors lg:gap-3 lg:px-4",
                      active ? "bg-brand text-brand-foreground" : "hover:bg-accent",
                    )}
                  >
                    <Icon className="size-4" aria-hidden />
                    {f.label}
                    {n ? <span className="ml-auto font-pix text-[0.65rem]">{n}</span> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="min-w-0">
          {folder === "compose" ? (
            <div className="p-4 sm:p-6">
              <h1 className="mb-4 text-h1">New email</h1>
              <ComposeTab
                viewerId={adminProfile.id}
          adminEmail={adminProfile?.email ?? ""}
                initialTo={sp.to ? sp.to.split(",").filter(Boolean) : []}
                templates={EMAIL_TEMPLATES.map((t) => ({ id: t.id, label: t.label, defaultSubject: t.defaultSubject, hint: t.hint }))}
              />
            </div>
          ) : folder === "notify" ? (
            <NotifyTab batches={notify?.batches ?? []} ready={notify?.ready ?? false} canWrite={canWrite} initialTo={sp.to ? sp.to.split(",").filter(Boolean) : []} initialTitle={sp.title?.slice(0, 140) ?? ""} initialText={sp.text?.slice(0, 1000) ?? ""} />
          ) : folder === "waiting" ? (
            <div className="p-4 sm:p-6"><WaitingPanel data={waiting} canWrite={canWrite} /></div>
          ) : folder === "failed" && listFailed ? (
            <div className="p-4 sm:p-6"><LoadError what={COULD_NOT} /></div>
          ) : folder === "failed" && !openSent ? (
            <FailedList items={failedItems} canWrite={canWrite} />
          ) : listFolder ? (
            <div className="grid min-h-full grid-cols-[minmax(0,1fr)] content-start xl:content-stretch xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
              {/* List */}
              <section aria-label={folder} className={cn("min-w-0 border-foreground/10 xl:border-r-2", reading && "hidden xl:block")}>
                <div className="border-b-2 border-foreground/10 p-3">
                  <h1 className="sr-only">{folder === "inbox" ? "Inbox" : folder === "archived" ? "Archived" : folder === "sent" ? "Sent" : "Failed"}</h1>
                  <FilterBar
                    key={folder}
                    search={{ label: `Search ${folder}`, placeholder: `Search ${folder}` }}
                    selects={replies ? INBOX_SELECTS : folder === "sent" ? SENT_SELECTS : []}
                  />
                </div>
                {listNotes}
                {listFailed ? (
                  <LoadError what={COULD_NOT} />
                ) : replies ? (
                  inbox.length === 0 ? (
                    <p className="p-6 text-sm font-semibold text-muted-foreground">{emptyInbox}</p>
                  ) : (
                    <ul className="divide-y divide-foreground/10">
                      {inbox.map((r) => (
                        <li key={r.id}>
                          <Link
                            data-mail-row
                            href={`/admin/emails?folder=${folder}&id=${r.id}`}
                            aria-current={openIn?.id === r.id ? "true" : undefined}
                            className={cn("block px-4 py-3 transition-colors hover:bg-accent aria-[current=true]:bg-status-success-bg", !r.read_at && "bg-card")}
                          >
                            <span className="flex items-baseline justify-between gap-2">
                              <span className={cn("truncate text-sm", r.read_at ? "font-semibold" : "font-black")}>{r.from_name || r.from_email}</span>
                              <span className="shrink-0 text-caption text-muted-foreground">{when(r.received_at)}</span>
                            </span>
                            <span className={cn("block truncate text-sm", !r.read_at && "font-bold")}>{r.subject ?? "(no subject)"}</span>
                            <span className="block truncate text-caption text-muted-foreground">{r.body_text?.slice(0, 120)}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )
                ) : sent.length === 0 ? (
                  <p className="p-6 text-sm font-semibold text-muted-foreground">{folder === "failed" ? "Nothing failed. Good." : "Nothing sent yet."}</p>
                ) : (
                  <ul className="divide-y divide-foreground/10">
                    {sent.map((r) => {
                      const st = sentStatus(r);
                      return (
                        <li key={r.id}>
                          <Link
                            data-mail-row
                            href={`/admin/emails?folder=${folder}&id=${r.id}`}
                            aria-current={openSent?.id === r.id ? "true" : undefined}
                            className="block px-4 py-3 transition-colors hover:bg-accent aria-[current=true]:bg-status-success-bg"
                          >
                            <span className="flex items-baseline justify-between gap-2">
                              <span className="truncate text-sm font-bold">{r.name || r.recipient}</span>
                              <span className="shrink-0 text-caption text-muted-foreground">{when(r.sent_at ?? r.created_at)}</span>
                            </span>
                            <span className="flex items-center justify-between gap-2">
                              <span className="truncate text-sm">{r.subject}</span>
                              <span className={cn("inline-flex h-5 shrink-0 items-center rounded-full border-2 px-1.5 text-[0.65rem] font-bold", st.cls)}>{st.label}</span>
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              {/* Reading pane */}
              <section aria-label="Email" className={cn("min-w-0 p-4 sm:p-6", !reading && "hidden xl:block")}>
                {openIn ? (
                  <article className="space-y-5">
                    <Link href={`/admin/emails?folder=${folder}`} className="inline-flex items-center gap-1.5 text-sm font-bold xl:hidden">
                      <ArrowLeft className="size-4" aria-hidden /> {folder === "archived" ? "Archived" : "Inbox"}
                    </Link>
                    <h2 className="text-h1 break-words">{openIn.subject ?? "(no subject)"}</h2>
                    <p className="text-sm">
                      <span className="font-bold">{openIn.from_name ?? openIn.from_email}</span>{" "}
                      <span className="text-muted-foreground">&lt;{openIn.from_email}&gt; · {when(openIn.received_at)}</span>{" "}
                      <Link href={`/admin/people/${personKey(openIn.from_email)}`} className="font-bold text-link underline-offset-4 hover:underline">Open in People</Link>
                    </p>
                    <div className="rounded-2xl border-2 border-foreground/15 bg-card p-5 text-sm whitespace-pre-line break-words">{openIn.body_text ?? "(No text version, open it in Resend.)"}</div>
                    <InboundControls id={openIn.id} archived={Boolean(openIn.archived_at)} unread={!openIn.read_at} backHref={`/admin/emails?folder=${folder}${keepMail}`} />
                  </article>
                ) : openSent ? (
                  <article className="space-y-5">
                    <Link href={`/admin/emails?folder=${folder}`} className="inline-flex items-center gap-1.5 text-sm font-bold xl:hidden">
                      <ArrowLeft className="size-4" aria-hidden /> {folder === "failed" ? "Failed" : "Sent"}
                    </Link>
                    <h2 className="text-h1 break-words">{openSent.subject}</h2>
                    <p className="text-sm">
                      To <span className="font-bold">{openSent.name ?? openSent.recipient}</span>{" "}
                      <span className="text-muted-foreground">&lt;{openSent.recipient}&gt;</span>{" "}
                      <Link href={`/admin/people/${personKey(openSent.recipient)}`} className="font-bold text-link underline-offset-4 hover:underline">Open in People</Link>
                    </p>
                    <ol className="grid gap-2 sm:grid-cols-4">
                      {[
                        ["Sent", openSent.sent_at],
                        ["Delivered", openSent.delivered_at],
                        ["Opened", openSent.opened_at],
                        [openSent.bounced_at ? "Bounced" : "Clicked", openSent.bounced_at ?? openSent.clicked_at],
                      ].map(([k, v]) => (
                        <li key={k} className={cn("rounded-xl border-2 px-3 py-2", v ? "border-foreground bg-card" : "border-dashed border-foreground/25 text-muted-foreground")}>
                          <span className="block text-eyebrow">{k}</span>
                          <span className="block text-sm font-bold">{v ? when(v) : "Not yet"}</span>
                        </li>
                      ))}
                    </ol>
                    {openSent.error_reason ? <p className="rounded-xl border-2 border-destructive bg-status-alert-bg p-3 text-sm font-semibold text-status-alert-fg">{openSent.error_reason}</p> : null}
                    <div className="rounded-2xl border-2 border-foreground/15 bg-card p-5 text-sm whitespace-pre-line break-words">
                      {openSent.body_text ?? (openSent.template_id === "credential" ? "Account setup email (the link is secret, so its text isn't kept)." : "No copy of this email was kept.")}
                    </div>
                  </article>
                ) : (
                  <div className="flex h-full min-h-64 flex-col items-center justify-center gap-2 text-center text-muted-foreground">
                    <Inbox className="size-10" aria-hidden />
                    <p className="text-sm font-semibold">Pick an email to read it.</p>
                    <p className="text-caption">J / K to move · C to compose</p>
                  </div>
                )}
              </section>
            </div>
          ) : null}
        </div>
      </div>

      {/* Compose button on phones (Gmail's floating pencil) */}
      {canWrite && folder !== "compose" && !reading ? (
        // Room under the last email so the floating button never covers it.
        <div aria-hidden className="h-20 lg:hidden" />
      ) : null}
      {canWrite && folder !== "compose" && !reading ? (
        <Link
          href="/admin/emails?folder=compose"
          aria-label="Compose"
          className="kb-hide fixed right-4 bottom-[calc(var(--nav-h)+1rem)] z-30 flex h-14 items-center gap-2 rounded-2xl border-2 border-foreground bg-primary px-5 font-bold text-primary-foreground hard-shadow-md lg:hidden"
        >
          <PenSquare className="size-5" aria-hidden /> Compose
        </Link>
      ) : null}
    </div>
  );
}
