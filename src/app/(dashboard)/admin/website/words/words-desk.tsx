"use client";

import * as React from "react";
import { toast } from "sonner";

import type { Res } from "@/components/clinic/result";
import { Switch } from "@/components/ui/switch";
import { shortFault, WORDS_QUESTIONS, wordsWhole, type StudentWordsAdmin, type StudentWordsAskBody, type StudentWordsBody, type StudentWordsItem, type StudentWordsState, type WordsQuestion, type WordsUse } from "@/lib/app-api/contract-site";
import { cn } from "@/lib/utils";
import { Block, Empty, Field, RowItem, Rows, Status, btn, control, type Tone } from "../../_v2/kit";

/** What students wrote, new ones first. He can shorten an answer with "...", never change a word. */
export type WordsActions = { ask: (b: StudentWordsAskBody) => Promise<Res<StudentWordsAdmin>>; decide: (id: string, b: StudentWordsBody) => Promise<Res<StudentWordsAdmin>> };
const LOST = { ok: false as const, error: "Could not reach the server. Try again." };
const PARTS: { state: StudentWordsState; title: string }[] = [
  { state: "new", title: "Waiting for your yes" },
  { state: "refused", title: "The student said no to the shorter text" },
  { state: "asked", title: "Waiting for the student's yes" },
  { state: "shown", title: "On the website" },
  { state: "hidden", title: "Not shown" },
  { state: "private", title: "Only for the team" },
];
const WORD: Record<StudentWordsState, [Tone, string]> = { new: ["warn", "New"], refused: ["warn", "Said no to the shorter text"], asked: ["quiet", "The student is asked"], shown: ["ok", "On the website"], hidden: ["quiet", "Not shown"], private: ["quiet", "The student said: not on the website"] };

export function WordsDesk({ data: first, actions }: { data: StudentWordsAdmin; actions: WordsActions }) {
  const [data, setData] = React.useState(first);
  const [busy, setBusy] = React.useState(false);
  const send = async (work: Promise<Res<StudentWordsAdmin>>, word: string): Promise<boolean> => {
    setBusy(true);
    const r = await work.catch(() => LOST);
    setBusy(false);
    if (!r.ok) {
      toast.error(r.error);
      return false;
    }
    setData(r.data);
    toast.success(word);
    return true;
  };
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-6)]">
      <div className="flex min-w-0 flex-col gap-2">
        <label className="flex min-h-11 items-center gap-3 type-body font-semibold">
          <Switch checked={data.asking} disabled={!data.canWrite || busy} onCheckedChange={(asking) => void send(actions.ask({ asking, rev: data.askingRev }), asking ? "Students are asked from now on." : "Nobody is asked any more.")} />
          Ask students in the app
        </label>
        <p className="type-small text-muted-foreground">Each student is asked once, after a case is accepted or when the batch has ended. They choose their name and if the website may show it, and can take it back at any time.</p>
      </div>
      {data.items.length ? (
        PARTS.map(({ state, title }) => {
          const list = data.items.filter((i) => i.state === state);
          return list.length ? (
            <Block key={state} title={title} count={list.length}>
              <Rows label={title}>
                {list.map((i) => (
                  <One key={`${i.id}-${i.rev}`} item={i} write={data.canWrite} busy={busy} decide={(b, word) => send(actions.decide(i.id, b), word)} />
                ))}
              </Rows>
            </Block>
          ) : null;
        })
      ) : (
        <Empty>{data.asking ? "Nobody has written yet." : "Nobody has written yet. Students are not asked."}</Empty>
      )}
    </div>
  );
}

function One({ item, write, busy, decide }: { item: StudentWordsItem; write: boolean; busy: boolean; decide: (b: StudentWordsBody, word: string) => Promise<boolean> }) {
  const said = WORDS_QUESTIONS.filter((q) => item.answers[q.id]);
  const [open, setOpen] = React.useState(false);
  const [text, setText] = React.useState<Record<WordsQuestion, string>>(() => ({ afraid: item.use?.afraid ?? item.answers.afraid, can: item.use?.can ?? item.answers.can, tell: item.use?.tell ?? item.answers.tell }));
  const [on, setOn] = React.useState<Record<WordsQuestion, boolean>>(() => ({ afraid: item.use ? !!item.use.afraid : !!item.answers.afraid, can: item.use ? !!item.use.can : !!item.answers.can, tell: item.use ? !!item.use.tell : !!item.answers.tell }));
  const faults = said.filter((q) => on[q.id]).map((q) => shortFault(item.answers[q.id], text[q.id]));
  const none = !said.some((q) => on[q.id]);
  const use: WordsUse = { afraid: on.afraid ? text.afraid : null, can: on.can ? text.can : null, tell: on.tell ? text.tell : null };
  const whole = wordsWhole(item.answers, use);
  const [tone, word] = WORD[item.state];
  return (
    <RowItem>
      <span className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="type-body font-semibold [overflow-wrap:anywhere]">{item.who}</span>
        <Status tone={tone}>{word}</Status>
      </span>
      {item.state === "private" ? null : <span className="type-small text-muted-foreground">{`${item.showAs ? `Shown as: ${item.showAs}` : "Shown without a name"}. ${item.adult ? "Said: I am 18 or older" : "Did not say 18 or older"}.`}</span>}
      {open ? (
        <form
          className="flex min-w-0 flex-col gap-4"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await decide({ rev: item.rev, use }, whole ? "It is on the website now." : "The student is asked. It is shown after their yes.")) setOpen(false);
          }}
        >
          <p className="type-small text-muted-foreground">You can leave words out. Put ... where they stood. The student reads the shorter text and has to say yes before it is shown.</p>
          {said.map((q) => {
            const fault = on[q.id] ? shortFault(item.answers[q.id], text[q.id]) : null;
            return (
              <div key={q.id} className="flex min-w-0 flex-col gap-2">
                <label className="flex min-h-11 items-center gap-3 type-small font-semibold">
                  <Switch checked={on[q.id]} onCheckedChange={(x) => setOn({ ...on, [q.id]: x })} />
                  {`Show: ${q.text}`}
                </label>
                {on[q.id] ? (
                  <Field label="Their words" hint={fault ? undefined : text[q.id].trim() === item.answers[q.id].trim() ? undefined : `Whole answer: ${item.answers[q.id]}`}>
                    <textarea rows={4} value={text[q.id]} maxLength={1100} aria-invalid={!!fault} onChange={(e) => setText({ ...text, [q.id]: e.target.value })} className={cn(control, "h-auto min-h-24 py-2")} />
                  </Field>
                ) : null}
                {fault ? (
                  <span role="alert" className="flex flex-wrap items-center gap-2 type-small text-status-alert-fg">
                    {fault}
                    <button type="button" className={btn.ghost} onClick={() => setText({ ...text, [q.id]: item.answers[q.id] })}>
                      Whole answer again
                    </button>
                  </span>
                ) : null}
              </div>
            );
          })}
          <span className="flex flex-wrap gap-2">
            <button type="submit" disabled={busy || none || faults.some(Boolean)} className={btn.primary}>
              {whole ? "Show on the website" : "Ask the student"}
            </button>
            <button type="button" disabled={busy} className={btn.ghost} onClick={() => setOpen(false)}>
              Back
            </button>
          </span>
        </form>
      ) : (
        <>
          {said.map((q) => {
            const t = item.answers[q.id];
            const used = item.use?.[q.id];
            const both = item.state === "shown" || item.state === "asked";
            return t ? (
              <span key={q.id} className="flex min-w-0 flex-col">
                <span className="type-small text-muted-foreground">{q.text}</span>
                <span className="type-body whitespace-pre-line [overflow-wrap:anywhere]">{t}</span>
                {both && used !== t ? <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">{used ? `${item.state === "asked" ? "Shorter text" : "Visitors read"}: ${used}` : "Not on the website"}</span> : null}
              </span>
            ) : null;
          })}
          {write && item.state !== "private" ? (
            <span className="flex flex-wrap gap-2">
              <button type="button" disabled={busy} className={btn.ink} onClick={() => setOpen(true)}>
                {item.state === "shown" || item.state === "asked" ? "Change what is shown" : "Choose what to show"}
              </button>
              {item.state === "hidden" ? null : (
                <button type="button" disabled={busy} className={btn.quiet} onClick={() => void decide({ rev: item.rev, use: null }, "The website does not show it.")}>
                  {item.state === "shown" ? "Take off the website" : "Do not show"}
                </button>
              )}
            </span>
          ) : null}
        </>
      )}
    </RowItem>
  );
}
