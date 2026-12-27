"use client";

import * as React from "react";
import { MessageCircle, MoreHorizontal, Phone } from "lucide-react";

import { fieldClass, primaryButton, quietButton, textButton } from "@/components/ds/parts";
import type { Res } from "@/components/clinic/result";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { ClinicTeamMate, ClinicTeamPage, ClinicTeamReply, ClinicTeamReplyBody, ClinicTeamUpdate } from "@/lib/app-api/contract";
import { waDigits } from "@/lib/phone";
import { useFresh } from "@/components/live/use-fresh";
import { cn } from "@/lib/utils";
import { ShareNumber } from "./share-number";
import { useOnce, whenLine } from "./use-team";

/**
 * My team: every teammate (lead first) with Call and WhatsApp where they chose
 * to show their number, then my lead's updates. The server has already left
 * out everything this student may not see.
 */

export type MyTeamActions = {
  share: (share: boolean) => Promise<Res<ClinicTeamPage>>;
  post: (text: string) => Promise<Res<ClinicTeamPage>>;
  edit: (id: string, text: string) => Promise<Res<ClinicTeamPage>>;
  remove: (id: string) => Promise<Res<ClinicTeamPage>>;
  reply: (id: string, body: ClinicTeamReplyBody) => Promise<Res<ClinicTeamPage>>;
};

export function MyTeamView({ data: first, actions }: { data: ClinicTeamPage; actions: MyTeamActions }) {
  const [data, setData] = useFresh(first);
  const t = data.team;
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      {data.updatesReady ? <ShareNumber share={data.share} hasNumber={data.hasNumber} save={actions.share} onSaved={setData} /> : null}
      {t ? (
        <>
          <section aria-labelledby="team-members" className="flex min-w-0 flex-col gap-2">
            <h2 id="team-members" className="type-h3">
              {t.name}
            </h2>
            <p className="type-small text-muted-foreground">{t.time}</p>
            <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
              {data.members.map((m) => (
                <Mate key={m.userId} m={m} numbers={data.updatesReady} />
              ))}
            </ul>
          </section>
          <Updates data={data} actions={actions} onData={setData} />
        </>
      ) : (
        <p className="border-y border-[var(--ds-hairline)] py-6 type-small text-muted-foreground">You are not in a team yet.</p>
      )}
    </div>
  );
}

function Mate({ m, numbers }: { m: ClinicTeamMate; numbers: boolean }) {
  const name = m.name ?? "Student";
  const wa = waDigits(m.phone);
  return (
    <li className="flex min-h-14 min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2">
      <span className="flex min-w-0 flex-col">
        <span className="type-body font-semibold [overflow-wrap:anywhere]">{name}</span>
        <span className="type-small text-muted-foreground">
          {[m.lead ? "Lead" : null, m.me ? "You" : null, !m.me && !m.phone && numbers ? "Has not shared a number yet" : null].filter(Boolean).join(". ")}
        </span>
      </span>
      {!m.me && wa ? (
        <span className="flex gap-2">
          <a href={`tel:+${wa}`} aria-label={`Call ${name}`} className={quietButton}>
            <Phone aria-hidden /> Call
          </a>
          <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${name}`} className={quietButton}>
            <MessageCircle aria-hidden /> WhatsApp
          </a>
        </span>
      ) : null}
    </li>
  );
}

function Write({ label, max, send, start = "", busy, onDone, button }: { label: string; max: number; button: string; start?: string; busy: boolean; send: (text: string) => Promise<boolean>; onDone?: () => void }) {
  const [text, setText] = React.useState(start);
  return (
    <form
      className="flex min-w-0 flex-col gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        if (text.trim() && (await send(text.trim()))) {
          setText("");
          onDone?.();
        }
      }}
    >
      <textarea aria-label={label} placeholder={label} value={text} onChange={(e) => setText(e.target.value)} maxLength={max} rows={3} className={fieldClass} />
      <button type="submit" disabled={busy || !text.trim()} className={cn(primaryButton, "sm:self-start")}>
        {busy ? "Sending" : button}
      </button>
    </form>
  );
}

type Props = { data: ClinicTeamPage; actions: MyTeamActions; onData: (d: ClinicTeamPage) => void };

function Updates({ data, actions, onData }: Props) {
  const { busy, error, run } = useOnce();
  if (!data.updatesReady) return null;
  return (
    <section aria-labelledby="team-updates" className="flex min-w-0 flex-col gap-3">
      <h2 id="team-updates" className="type-h3">
        Updates
      </h2>
      <p className="type-small text-muted-foreground">{data.canPost ? "The admin can read your updates and the replies." : "Only your lead and the admin see your reply."}</p>
      {data.canPost ? <Write label="Write to your team" button="Post update" max={1000} busy={busy} send={(text) => run(() => actions.post(text), onData)} /> : null}
      {error ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {error}
        </p>
      ) : null}
      {data.updates.length ? (
        <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
          {data.updates.map((u) => (
            <Update key={u.id} u={u} canPost={data.canPost} actions={actions} onData={onData} />
          ))}
        </ul>
      ) : (
        <p className="type-small text-muted-foreground">No updates yet.</p>
      )}
    </section>
  );
}

const Message = ({ r }: { r: ClinicTeamReply }) => (
  <p className="type-small [overflow-wrap:anywhere]">
    <span className="font-semibold">{r.mine ? "You" : (r.authorName ?? "Student")}</span>
    <span className="text-muted-foreground"> {whenLine(r.at)}</span>
    <span className="block whitespace-pre-wrap">{r.text}</span>
  </p>
);

function Update({ u, canPost, actions, onData }: { u: ClinicTeamUpdate; canPost: boolean; actions: MyTeamActions; onData: (d: ClinicTeamPage) => void }) {
  const { busy, error, run } = useOnce();
  const [open, setOpen] = React.useState<"edit" | "delete" | "reply" | null>(null);
  const [to, setTo] = React.useState<string | null>(null);
  // The lead reads one conversation per student; a member has only their own.
  const people = canPost ? [...new Map(u.replies.filter((r) => r.memberId).map((r) => [r.memberId!, r.memberName ?? "Student"]))] : [];
  return (
    <li className="flex min-w-0 flex-col gap-2 py-3">
      <div className="flex min-w-0 items-center justify-between gap-2">
        <p className="type-small text-muted-foreground">
          {u.authorName ?? "Your lead"}. {whenLine(u.at)}
          {u.edited ? ". Changed" : ""}
        </p>
        {u.canDelete ? (
          <DropdownMenu>
            <DropdownMenuTrigger className={quietButton} aria-label="More for this update">
              <MoreHorizontal aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {u.canEdit ? <DropdownMenuItem onSelect={() => setOpen("edit")}>Edit</DropdownMenuItem> : null}
              <DropdownMenuItem onSelect={() => setOpen("delete")}>Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>
      {open === "edit" ? (
        <Write label="Change your update" button="Save" max={1000} start={u.text} busy={busy} send={(text) => run(() => actions.edit(u.id, text), onData)} onDone={() => setOpen(null)} />
      ) : (
        <p className="whitespace-pre-wrap type-body [overflow-wrap:anywhere]">{u.text}</p>
      )}
      {canPost ? (
        <>
          {u.replies.filter((r) => !r.memberId).map((r) => <Message key={r.id} r={r} />)}
          {people.map(([id, name]) => (
            <div key={id} className="flex min-w-0 flex-col gap-2 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-3">
              {u.replies.filter((r) => r.memberId === id).map((r) => <Message key={r.id} r={r} />)}
              {to === id ? (
                <Write label={`Reply to ${name}`} button="Send" max={500} busy={busy} send={(text) => run(() => actions.reply(u.id, { text, memberId: id }), onData)} onDone={() => setTo(null)} />
              ) : (
                <button type="button" className={cn(textButton, "self-start")} onClick={() => setTo(id)}>
                  Reply to {name}
                </button>
              )}
            </div>
          ))}
          {open === "delete" ? (
            <div className="flex flex-wrap items-center gap-4">
              <span className="type-small">Delete this update?</span>
              <button type="button" disabled={busy} className={textButton} onClick={() => void run(() => actions.remove(u.id), onData)}>
                Yes, delete
              </button>
              <button type="button" className={textButton} onClick={() => setOpen(null)}>
                Keep
              </button>
            </div>
          ) : null}
        </>
      ) : (
        <>
          {u.replies.map((r) => <Message key={r.id} r={r} />)}
          {open === "reply" ? (
            <Write label="Reply to your lead" button="Send" max={500} busy={busy} send={(text) => run(() => actions.reply(u.id, { text }), onData)} onDone={() => setOpen(null)} />
          ) : (
            <button type="button" className={cn(textButton, "self-start")} onClick={() => setOpen("reply")}>
              Reply
            </button>
          )}
        </>
      )}
      {error ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {error}
        </p>
      ) : null}
    </li>
  );
}
