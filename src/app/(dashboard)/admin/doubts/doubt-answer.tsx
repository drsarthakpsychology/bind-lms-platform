"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useGoUp } from "@/components/navigation/way-back";
import { QueueNav } from "@/components/admin/queue-nav";
import { SaveError, useSaveState } from "@/components/ds/save";
import type { DoubtPlace } from "@/lib/doubts/place";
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
  body,
  topic,
  place,
  concern,
  replies,
  canWrite,
  listHref = "/admin/doubts",
  others = [],
  author = "this student",
  prevHref,
  nextHref,
  position,
  total,
  left,
}: {
  id: string;
  body: string;
  topic: string | null;
  place?: DoubtPlace;
  concern: boolean;
  replies: AnswerReply[];
  canWrite: boolean;
  /** The list this was opened from, with its filters. */
  listHref?: string;
  /** Other questions of the same student that wait. */
  others?: { id: string; title: string; when: string; href: string }[];
  author?: string;
  prevHref: string | null;
  nextHref: string | null;
  position: number;
  total: number;
  left?: string;
}) {
  const router = useRouter();
  const goUp = useGoUp();
  const [text, setText] = React.useState("");
  const [fromAi, setFromAi] = React.useState(false);
  const save = useSaveState();
  const [drafting, startDraft] = React.useTransition();
  const busy = save.pending || drafting;

  function send(then: "next" | "list" = "next") {
    const sent = text.trim();
    if (!sent || busy) return;
    void save
      .run(() => replyFromInbox(id, sent))
      .then((ok) => {
        if (!ok) return;
        setText("");
        setFromAi(false);
        const next = then === "next" ? nextHref : null;
        toast.success(next ? "Reply sent. Here is the next one." : "Reply sent.");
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
              className={cn(control, "h-auto min-h-32 py-2 text-base md:text-sm lg:h-auto")}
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

      <QueueNav prevHref={prevHref} nextHref={nextHref} position={position} total={total} left={left} note={<SaveError message={save.status === "error" ? `Not sent. Your words are still in the box. ${save.error}` : null} />}>
        {canWrite ? (
          <>
            <button type="button" className={btn.primary} disabled={busy || !text.trim()} aria-busy={save.pending || undefined} onClick={() => send()}>
              {save.pending ? "Sending" : nextHref ? "Reply and next" : "Send reply"}
            </button>
            {nextHref ? (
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
