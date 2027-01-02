import Link from "next/link";
import { PersonLinks } from "@/components/admin/person-links";
import { notFound, redirect } from "next/navigation";
import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import { ChevronLeft, Mail, MessageCircle, Phone } from "lucide-react";

import { createAdminClient } from "@/lib/supabase/server";
import { emailFromKey, loadPipeline, loadTimeline, STAGE_LABEL } from "@/lib/crm/people";
import { emailAllowance } from "@/lib/email/personal";
import { istDay } from "@/lib/crm/views";
import { personFacts } from "@/lib/crm/person-facts";
import { PersonQuick } from "./person-quick";
import { AddEmail } from "./add-email";
import { PersonActions } from "./person-actions";
import { PersonDesk } from "./person-desk";
import { CAME_FROM, crmDay, crmWord, LOST_REASONS, nextWords, STEPS } from "@/lib/app-api/contract-crm";
import { nowMs, personFrom, personLost, personNext, personStep } from "@/lib/crm/stages";
import { ASK_EMAIL, emailShown, nowKnownAs, phoneOnly } from "@/lib/people/phone-only";
import { cn } from "@/lib/utils";
import { readFlags } from "@/lib/flags";
import { uiV2For } from "@/lib/ui/v2";
import { AdminPage, Facts, LoadError } from "../../_v2/kit";
import { PersonV2 } from "../../_v2/person";

export const dynamic = "force-dynamic";

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/**
 * A person's record (the Attio / HubSpot contact page): details and stage on
 * the left, the whole history: enquiry, emails sent / opened / replied,
 * calls, WhatsApps, notes, account setup, on the right, newest first.
 */
export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  // Defence in depth: layouts don't re-render on every navigation, so the page
  // re-checks admin itself before reading data.
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const { id } = await params;
  const email = emailFromKey(id);
  if (!email) notFound();
  const admin = createAdminClient();
  const orNull = <T,>(x: Promise<T>): Promise<T | null> =>
    x.catch((e: unknown) => {
      console.error("admin person:", e instanceof Error ? e.message : e);
      return null;
    });
  const [pipe, history] = await Promise.all([orNull(loadPipeline(admin)), orNull(loadTimeline(admin, email))]);
  if (!pipe) {
    return (
      <AdminPage title="Person" back={{ href: "/admin/people", label: "Enquiries" }}>
        <LoadError what="this person" />
      </AdminPage>
    );
  }
  const timeline = history ?? [];
  const canWrite = isSuperAdmin(me);
  const people = pipe.people;
  const p = people.find((x) => x.email === email.toLowerCase());
  const now = p ? undefined : nowKnownAs(email, people);
  if (now) redirect(`/admin/people/${now.key}`);
  if (!p) notFound();
  const noEmail = phoneOnly(p.email);
  const wa = p.phone ? `https://wa.me/${p.phone.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}` : null;
  const follow = p.followUpAt ? istDay(p.followUpAt) : "";
  // A View Admin reads these; changing them is for the Super Admin, as the server says too.
  const readOnly = [
    { label: "Stage", value: STAGE_LABEL[p.stage] },
    { label: "Next follow-up", value: p.followUpAt ? new Date(p.followUpAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" }) : "Not set" },
  ];

  if (uiV2For(await readFlags(), me.role)) {
    const today = crmDay(new Date(nowMs()).toISOString());
    const [step, lost, next] = [personStep(p), personLost(p), personNext(p)];
    const look = [
      { label: "Step", value: `${crmWord(STEPS, step)}${lost ? `: ${crmWord(LOST_REASONS, lost)}` : ""}` },
      { label: "Next day", value: next ? nextWords(next, today) : "No day yet" },
      { label: "Came from", value: crmWord(CAME_FROM, personFrom(p)) },
    ];
    return (
      <PersonV2
        name={p.name}
        lead={[crmWord(STEPS, step), crmWord(CAME_FROM, personFrom(p)), p.newEnquiry && step !== "new" ? "Asked again" : ""].filter(Boolean).join(" · ")}
        links={p.studentId ? <PersonLinks userId={p.studentId} email={p.email} here="people" v2 /> : null}
        headerActions={<PersonQuick p={p} today={today} canWrite={canWrite} paymentReady={pipe.paymentReady} allowance={await emailAllowance(admin)} />}
        contact={[
          { label: "Call", href: p.phone ? `tel:${p.phone}` : null },
          { label: noEmail ? ASK_EMAIL : "Email", href: noEmail ? null : `/admin/emails?folder=compose&to=${encodeURIComponent(p.email)}` },
          { label: "WhatsApp", href: wa, external: true },
        ]}
        facts={personFacts(p, pipe.paymentReady)}
        actions={
          <>
            {p.message ? <p className="mb-5 border-l-2 border-foreground pl-3 type-body whitespace-pre-line [overflow-wrap:anywhere]">{p.message}</p> : null}
            {noEmail && canWrite ? <AddEmail email={p.email} v2 /> : null}
            {canWrite ? <PersonDesk email={p.email} name={p.name} step={step} lost={lost} next={next} from={personFrom(p)} today={today} isStudent={p.isStudent} crmReady={pipe.crmReady} /> : <Facts items={look} />}
          </>
        }
        timelineFailed={!history}
        timeline={timeline.map((t) => ({ title: t.title, body: t.body, at: t.at, when: when(t.at), tone: t.tone === "blue" ? "info" : t.tone === "red" ? "alert" : t.tone === "ink" ? "quiet" : "ok" }))}
      />
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/admin/people" className="inline-flex min-h-10 items-center gap-1.5 rounded-md border-2 border-foreground bg-card px-4 text-sm font-bold">
        <ChevronLeft className="size-4" aria-hidden /> Pipeline
      </Link>
      <PersonLinks userId={p.studentId} email={p.email} here="people" />

      <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <aside className="space-y-4">
          <div className="rounded-2xl border-2 border-foreground bg-card p-5 hard-shadow-sm">
            <div className="flex items-center gap-3">
              <span aria-hidden className="flex size-14 shrink-0 items-center justify-center rounded-full border-2 border-foreground bg-primary font-pix text-lg text-primary-foreground">
                {p.name[0]?.toUpperCase() ?? "?"}
              </span>
              <div className="min-w-0">
                <h1 className="text-h2 break-words">{p.name}</h1>
                <p className="text-caption font-semibold text-muted-foreground">
                  {p.isStudent ? "Student" : "Enquiry"} · {STAGE_LABEL[p.stage]}
                </p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {noEmail ? (
                <span className="flex flex-col items-center gap-1 rounded-xl border-2 border-foreground/40 py-2 text-center text-caption font-bold text-muted-foreground">
                  <Mail className="size-5" aria-hidden /> {ASK_EMAIL}
                </span>
              ) : (
                <Link href={`/admin/emails?folder=compose&to=${encodeURIComponent(p.email)}`} className="flex flex-col items-center gap-1 rounded-xl border-2 border-foreground py-2 text-caption font-bold hover:bg-primary">
                  <Mail className="size-5" aria-hidden /> Email
                </Link>
              )}
              <a href={wa ?? undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!wa} className={cn("flex flex-col items-center gap-1 rounded-xl border-2 border-foreground py-2 text-caption font-bold hover:bg-primary", !wa && "pointer-events-none opacity-40")}>
                <MessageCircle className="size-5" aria-hidden /> WhatsApp
              </a>
              <a href={p.phone ? `tel:${p.phone}` : undefined} aria-disabled={!p.phone} className={cn("flex flex-col items-center gap-1 rounded-xl border-2 border-foreground py-2 text-caption font-bold hover:bg-primary", !p.phone && "pointer-events-none opacity-40")}>
                <Phone className="size-5" aria-hidden /> Call
              </a>
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              {[
                ["Email", emailShown(p.email)],
                ["Phone", p.phone ?? "Not set"],
                ["Source", p.source ?? (p.isStudent ? "Added as a student" : "Not set")],
                ["Enquired", p.enquiredAt ? when(p.enquiredAt) : "No enquiry"],
                ["Emails sent", `${p.emailsSent}${p.opened ? " · opened" : ""}${p.replied ? " · replied" : ""}`],
                ...(p.isStudent ? [["Login", p.setupDone ? "Set up" : p.inviteSentAt ? "Link sent, not set up" : "Not sent yet"], ["Signed in", p.signedIn ? "Yes" : "No"]] : []),
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 border-b border-foreground/10 pb-2">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="min-w-0 truncate text-right font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          {noEmail && canWrite ? <AddEmail email={p.email} /> : null}
          {canWrite ? <PersonActions email={p.email} name={p.name} stage={p.stage} followUp={follow} isStudent={p.isStudent} /> : <Facts items={readOnly} />}
        </aside>

        <section aria-label="Timeline" className="space-y-3">
          <h2 className="text-h2">Timeline</h2>
          {!history ? (
            <LoadError what="the history" />
          ) : timeline.length === 0 ? (
            <p className="rounded-2xl border-2 border-dashed border-foreground/30 p-6 text-sm font-semibold text-muted-foreground">
              Nothing yet. Log a call or WhatsApp, or send an email.
            </p>
          ) : (
            <ol className="relative space-y-3 border-l-2 border-foreground/15 pl-5">
              {timeline.map((t, i) => (
                <li key={`${t.at}-${i}`} className="relative">
                  <span
                    aria-hidden
                    className={cn(
                      "absolute top-3 -left-[1.72rem] size-3.5 rounded-full border-2 border-foreground",
                      t.tone === "blue" ? "bg-brand" : t.tone === "red" ? "bg-destructive" : t.tone === "ink" ? "bg-screen" : "bg-primary",
                    )}
                  />
                  <div className="rounded-xl border-2 border-foreground/15 bg-card px-4 py-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-sm font-bold break-words">{t.title}</p>
                      <time className="text-caption text-muted-foreground" dateTime={t.at}>{when(t.at)}</time>
                    </div>
                    {t.body ? <p className="mt-1 text-sm whitespace-pre-line break-words text-foreground/85">{t.body}</p> : null}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
