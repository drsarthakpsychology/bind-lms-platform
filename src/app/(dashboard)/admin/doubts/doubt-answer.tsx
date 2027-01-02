"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useGoUp } from "@/components/navigation/way-back";
import { QueueNav } from "@/components/admin/queue-nav";
import { SaveError, useSaveState } from "@/components/ds/save";
import type { DoubtPlace } from "@/lib/doubts/place";
import { useDraft } from "@/lib/hooks/use-draft";
import { cn } from "@/lib/utils";
import { draftDoubtAnswer, replyFromInbox } from "../inbox/actions";
import { Block, Empty, RowLink, Rows, btn, control, link } from "../_v2/kit";

/**
 * The thread of one doubt with the reply box, and the queue bar under it.
 * "Reply and next" sends the answer and opens the next row of the list the
 * admin came from, so a morning's doubts are answered without going back to
 * the list between each. Ctrl or Cmd with Enter sends. Nothing is sent until
 * the admin presses the button; an AI draft only fills the box.
 */

export type AnswerReply = { id: string; author: string; body: string; when: string; solution: boolean };

export function DoubtAnswer({
  id,
  viewerId,
  body,
  topic,
  place,
  concern,
  replies,
  canWrite,
  listHref = "/admin/doubts",
  others = [],
  all = false,
  author = "this student",
  prevHref,
  nextHref,
  position,
  total,
  left,
  tools,
}: {
  id: string;
  /** Who is signed in: a draft belongs to one admin, also on a shared computer. */
  viewerId: string;
  body: string;
  topic: string | null;
  place?: DoubtPlace;
  concern: boolean;
  replies: AnswerReply[];
  canWrite: boolean;
  /** The list this was opened from, with its filters. */
  listHref?: string;
  /** Other questions of the same student that wait. */
  others?: { id: string; title: string; when: string; href: string; /** The same answer can go to it too: never a private concern. */ canJoin?: boolean }[];
  /** Opened with "One answer to all": those are ticked at first. */
  all?: boolean;
  author?: string;
  prevHref: string | null;
  nextHref: string | null;
  position: number;
  total: number;
  left?: string;
  /** Under the reply box of a private concern: the admins' notes and closing it. */
  tools?: React.ReactNode;
}) {
  const router = useRouter();
  const goUp = useGoUp();
  // Kept on this device until it is sent, one for each doubt (the reply box on a student's page shares it).
  const { value: text, setValue: setText, clear: clearText } = useDraft(`admin-reply:${viewerId}:doubt:${id}`);
  // Kept with the words, so an unchecked AI draft still says so after a reload.
  const { value: ai, setValue: setAi, clear: clearAi } = useDraft(`admin-reply-ai:${viewerId}:doubt:${id}`);
  const fromAi = ai === "1";
  const setFromAi = (on: boolean) => setAi(on ? "1" : "");
  const save = useSaveState();
  const joinable = others.filter((o) => o.canJoin && canWrite);
  const [also, setAlso] = React.useState<string[]>(() => (all ? joinable.map((o) => o.id) : []));
  /** Who has this answer already, also when the words changed after a fault: only the others still get it. */
  const [went, setWent] = React.useState<string[]>([]);
  /** One key until everybody has it, so a reply that was saved while its answer got lost is not posted again. */
  const key = React.useRef<string | null>(null);
  const goes = [id, ...also.filter((x) => joinable.some((o) => o.id === x))];
  const togo = goes.filter((x) => !went.includes(x)).length;
  const [drafting, startDraft] = React.useTransition();
  const busy = save.pending || drafting;

  function send(then: "next" | "list" = "next") {
    const sent = text.trim();
    if (!sent || busy) return;
    let earlier = false;
    void save
      .run(async () => {
        // One after the other. What went is remembered, so pressing again after a fault never sends it twice.
        const done = [...went];
        key.current ??= crypto.randomUUID();
        let error: string | null = null;
        for (const to of goes) {
          if (done.includes(to)) continue;
          const r = await replyFromInbox(to, sent, key.current).catch(() => ({ error: "Could not reach the server.", earlier: false }));
          if (r.error) error = r.error;
          else {
            done.push(to);
            if (r.earlier) earlier = true;
          }
        }
        setWent(done);
        const n = goes.filter((x) => done.includes(x)).length;
        return { error: error && n ? `${n} of ${goes.length} went. Press again for the rest. ${error}` : error };
      })
      .then((ok) => {
        if (earlier) toast("Your first words had arrived already, so the new ones were not sent there.");
        if (!ok) return;
        clearText();
        clearAi();
        setWent([]);
        key.current = null;
        // The next one could be a question this answer went to as well.
        const next = then === "next" && goes.length === 1 ? nextHref : null;
        toast.success(goes.length > 1 ? `Reply sent to ${goes.length} questions.` : next ? "Reply sent. Here is the next one." : "Reply sent.");
        // The next one takes this one's place, so Back is always the list. The last one goes back to the list.
        if (next) router.replace(next);
        else goUp(listHref);
      });
  }

  function draft() {
    const before = text;
    startDraft(async () => {
      const r = await draftDoubtAnswer(id).catch(() => ({ error: "The draft did not arrive. Check your internet and press Draft with AI again.", text: undefined }));
      if (r.error || !r.text) return void toast.error(r.error ?? "No draft came back. Write the reply yourself, or press Draft with AI again.");
      setText(r.text);
      setFromAi(true);
      // Words already in the box are never lost to a draft: one tap brings them back.
      if (before.trim()) toast("The draft replaced what you wrote.", { duration: 8000, action: { label: "Undo", onClick: () => { setText(before); setFromAi(false); } } });
    });
  }

  return (
    <>
      <article className="flex min-w-0 flex-col gap-[var(--ds-5)]">
        <div className="flex min-w-0 flex-col gap-2">
          {topic ? <p className="type-caption text-muted-foreground">{topic}</p> : null}
          <p className="type-reading whitespace-pre-line [overflow-wrap:anywhere]">{body || "No details written."}</p>
          {place ? <AskedAt place={place} /> : null}
        </div>

        <section aria-label="Answers" className="flex min-w-0 flex-col gap-2">
          <h2 className="type-h3">
            Answers <span className="ml-1 type-small font-medium text-muted-foreground type-num">{replies.length || ""}</span>
          </h2>
          {replies.length ? (
            <ol className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
              {replies.map((r) => (
                <li key={r.id} className="flex min-w-0 flex-col gap-1 py-3">
                  <p className="type-small text-muted-foreground">
                    <span className="font-semibold text-foreground">{r.author}</span> · {r.when}
                    {r.solution ? <span className="ml-2 font-semibold text-foreground">Marked as the answer</span> : null}
                  </p>
                  <p className="type-body whitespace-pre-line [overflow-wrap:anywhere]">{r.body}</p>
                </li>
              ))}
            </ol>
          ) : (
            <Empty>{concern ? "Nobody has replied yet. Only the student and the VIBHA team see this." : "Nobody has answered yet."}</Empty>
          )}
        </section>

        {canWrite ? (
          <form
            aria-label="Reply"
            className="flex min-w-0 flex-col gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <label htmlFor={`answer-${id}`} className="type-small font-semibold">
              Your reply
            </label>
            <textarea
              id={`answer-${id}`}
              rows={5}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (fromAi && !e.target.value) setFromAi(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  send();
                }
              }}
              aria-describedby={fromAi ? `answer-${id}-ai` : undefined}
              aria-keyshortcuts="Control+Enter Meta+Enter"
              className={cn(control, "h-auto min-h-32 py-2 text-base md:text-sm lg:pointer-fine:h-auto")}
            />
            {fromAi ? (
              <p id={`answer-${id}-ai`} role="status" className="type-caption text-muted-foreground">
                AI draft. Check the facts and edit it before you send.
              </p>
            ) : null}
          </form>
        ) : (
          <p className="type-small text-muted-foreground">View only. A Super Admin replies.</p>
        )}

        {tools}

        {joinable.length ? (
          <fieldset className="flex min-w-0 flex-col gap-1">
            <legend className="type-small font-semibold">Send this answer also to</legend>
            {joinable.map((o) => (
              <label key={o.id} className="flex min-h-11 cursor-pointer items-center gap-3 type-body">
                <input type="checkbox" className="size-5 shrink-0" checked={also.includes(o.id)} onChange={(e) => setAlso(e.target.checked ? [...also, o.id] : also.filter((x) => x !== o.id))} />
                <span className="min-w-0 [overflow-wrap:anywhere]">{o.title}</span>
              </label>
            ))}
          </fieldset>
        ) : null}

        {others.length ? (
          <Block title={`Also waiting from ${author}`} count={others.length}>
            <Rows label={`Also waiting from ${author}`}>
              {others.map((o) => (
                <RowLink key={o.id} href={o.href} title={o.title} meta={o.when} />
              ))}
            </Rows>
          </Block>
        ) : null}
      </article>

      <QueueNav prevHref={prevHref} nextHref={nextHref} position={position} total={total} left={left} note={<SaveError message={save.status === "error" ? `${went.length ? "" : "Not sent. "}Your words are still in the box. ${save.error}` : null} />}>
        {canWrite ? (
          <>
            <button type="button" className={btn.primary} disabled={busy || !text.trim()} aria-busy={save.pending || undefined} onClick={() => send()}>
              {save.pending ? "Sending" : went.length && togo ? `Send to the ${togo} left` : goes.length > 1 ? `Reply to ${goes.length} questions` : nextHref ? "Reply and next" : "Send reply"}
            </button>
            {nextHref && goes.length === 1 ? (
              <button type="button" className={btn.quiet} disabled={busy || !text.trim()} onClick={() => send("list")}>
                Reply, then the list
              </button>
            ) : null}
            <button type="button" className={btn.quiet} disabled={busy} onClick={draft}>
              {drafting ? "Drafting" : "Draft with AI"}
            </button>
          </>
        ) : null}
      </QueueNav>
    </>
  );
}

/** Where the student was: a link to the page, and the question with its right answer and their pick. */
function AskedAt({ place }: { place: DoubtPlace }) {
  return (
    <section aria-label="Asked from" className="flex min-w-0 flex-col gap-1.5 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-3 [overflow-wrap:anywhere]">
      {place.wrong ? <p className="type-small font-bold">The student thinks the answer is wrong</p> : null}
      {place.part ? <p className="type-small text-muted-foreground">{place.part}</p> : null}
      {place.q ? (
        <>
          <p className="type-body font-semibold">{place.q.text}</p>
          {place.q.right ? (
            <p className="type-small">
              <span className="font-semibold">Right answer:</span> {place.q.right}
            </p>
          ) : null}
          <p className="type-small">
            <span className="font-semibold">Student picked:</span> {place.q.pick ?? "Nothing"}
          </p>
        </>
      ) : null}
      <a href={place.path} className={link}>
        Open the page
      </a>
    </section>
  );
}
