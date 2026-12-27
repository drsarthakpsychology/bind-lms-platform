"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { MoreHorizontal } from "lucide-react";

import { fieldClass } from "@/components/ds/parts";
import type { Res } from "@/components/clinic/result";
import { useOnce, whenLine } from "@/components/clinic/team/use-team";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { ClinicTeamReplyBody, ClinicTeamUpdate } from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { Empty, Tag, btn } from "../../_v2/kit";

export type TeamUpdateAdminActions = {
  reply: (id: string, body: ClinicTeamReplyBody) => Promise<Res<unknown>>;
  remove: (kind: "update" | "reply", id: string) => Promise<Res<unknown>>;
};

/** Every team's updates with the conversations under them. Reply (to one student or the team) or remove. */
export function TeamUpdatesList({ updates, later = {}, canWrite, actions }: { updates: ClinicTeamUpdate[]; /** What this admin put off in the app: until when, in words. */ later?: Record<string, string>; canWrite: boolean; actions: TeamUpdateAdminActions }) {
  if (!updates.length) return <Empty>No updates to show.</Empty>;
  return (
    <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
      {updates.map((u) => (
        <One key={u.id} u={u} later={later[u.id]} canWrite={canWrite} actions={actions} />
      ))}
    </ul>
  );
}

function One({ u, later, canWrite, actions }: { u: ClinicTeamUpdate; later?: string; canWrite: boolean; actions: TeamUpdateAdminActions }) {
  const router = useRouter();
  const { busy, error, run } = useOnce();
  const [to, setTo] = React.useState<{ memberId?: string; name: string } | null>(null);
  const [ask, setAsk] = React.useState<string | null>(null);
  const [text, setText] = React.useState("");
  const boxId = React.useId();
  const people = [...new Map(u.replies.filter((r) => r.memberId).map((r) => [r.memberId!, r.memberName ?? "Student"]))];
  /** Words written for one student never stay in the box for another one or the team. */
  const writeTo = (next: { memberId?: string; name: string }) => {
    if (to?.memberId !== next.memberId) setText("");
    setTo(next);
  };
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!to || !text.trim()) return;
    if (await run(() => actions.reply(u.id, { text: text.trim(), ...(to.memberId ? { memberId: to.memberId } : {}) }), () => router.refresh())) {
      setTo(null);
      setText("");
    }
  };
  const remove = (kind: "update" | "reply", id: string) =>
    !canWrite ? null : ask === id ? (
      <span className="flex flex-wrap items-center gap-2">
        <span className="type-small">Remove it for students?</span>
        <button type="button" disabled={busy} className={btn.danger} onClick={() => void run(() => actions.remove(kind, id), () => router.refresh())}>
          Yes, remove
        </button>
        <button type="button" className={btn.quiet} onClick={() => setAsk(null)}>
          Keep
        </button>
      </span>
    ) : (
      <DropdownMenu>
        <DropdownMenuTrigger className={btn.ghost} aria-label={kind === "update" ? "More for this update" : "More for this reply"}>
          <MoreHorizontal aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setAsk(id)}>Remove</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  const replies = (memberId: string | null) =>
    u.replies
      .filter((r) => r.memberId === memberId)
      .map((r) => (
        <div key={r.id} className="flex min-w-0 flex-wrap items-start justify-between gap-2">
          <p className="min-w-0 flex-1 type-small [overflow-wrap:anywhere]">
            <span className="font-semibold">{r.authorName ?? "Student"}</span>
            <span className="text-muted-foreground"> {whenLine(r.at)}</span>
            <span className="block whitespace-pre-wrap">{r.text}</span>
          </p>
          {r.removed ? <Tag>Removed</Tag> : remove("reply", r.id)}
        </div>
      ));
  return (
    <li className="flex min-w-0 flex-col gap-2 py-4">
      <p className="flex min-w-0 flex-wrap items-center gap-2 type-small text-muted-foreground">
        <span className="font-semibold text-foreground">{u.teamName}</span>
        <span>
          {u.authorName ?? "Lead"}, {whenLine(u.at)}
        </span>
        {u.removed ? <Tag tone="warn">Removed</Tag> : null}
        {later ? <Tag>{later}</Tag> : null}
      </p>
      <p className="whitespace-pre-wrap type-body [overflow-wrap:anywhere]">{u.text}</p>
      {replies(null)}
      {people.map(([id, name]) => (
        <div key={id} className="flex min-w-0 flex-col gap-2 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-3">
          {replies(id)}
          {canWrite && !u.removed ? (
            <button type="button" className={cn(btn.quiet, "self-start")} onClick={() => writeTo({ memberId: id, name })}>
              Reply to {name}
            </button>
          ) : null}
        </div>
      ))}
      {canWrite && !u.removed ? (
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={btn.quiet} onClick={() => writeTo({ name: "the whole team" })}>
            Reply to team
          </button>
          {remove("update", u.id)}
        </div>
      ) : null}
      {to ? (
        <form className="flex min-w-0 flex-col gap-2" onSubmit={send}>
          <label htmlFor={`${boxId}-t`} className="type-small font-semibold">
            Message to {to.name}
          </label>
          <textarea key={to.memberId ?? "team"} id={`${boxId}-t`} autoFocus value={text} onChange={(e) => setText(e.target.value)} maxLength={500} rows={3} className={fieldClass} />
          <div className="flex gap-2">
            <button type="submit" disabled={busy || !text.trim()} className={btn.primary}>
              {busy ? "Sending" : "Send"}
            </button>
            <button type="button" className={btn.quiet} onClick={() => { setTo(null); setText(""); }}>
              Cancel
            </button>
          </div>
        </form>
      ) : null}
      {error ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {error}
        </p>
      ) : null}
    </li>
  );
}
