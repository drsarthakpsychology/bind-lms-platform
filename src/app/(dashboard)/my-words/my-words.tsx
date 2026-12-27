"use client";

import * as React from "react";
import type { Res } from "@/components/clinic/result";
import { Card, Choices, EmptyLine } from "@/components/ds";
import { fieldClass, labelClass, primaryButton, quietButton } from "@/components/ds/parts";
import { WORDS_QUESTIONS, type MyWordsAnswerBody, type MyWordsBody, type MyWordsPage, type WordsAnswers, type WordsName } from "@/lib/app-api/contract-site";
import { cn } from "@/lib/utils";

type Answer = Promise<Res<MyWordsPage>>;
export type MyWordsActions = { asked: () => Answer; save: (b: MyWordsBody) => Answer; answer: (b: MyWordsAnswerBody) => Answer; takeBack: () => Answer };
const LOST = { ok: false as const, error: "Could not reach the server. Your words are still here. Try again." };

export function MyWords({ data, actions }: { data: MyWordsPage; actions: MyWordsActions }) {
  const [d, setD] = React.useState(data);
  const [busy, setBusy] = React.useState(false);
  const [fault, setFault] = React.useState<string | null>(null);
  const [say, setSay] = React.useState<string | null>(null);
  const [write, setWrite] = React.useState(false);
  const [sure, setSure] = React.useState(false);
  const { asked } = actions;
  const ask = data.ask;
  React.useEffect(() => {
    // Opened once: the question does not come again.
    if (ask) void asked().catch(() => undefined);
  }, [ask, asked]);
  const run = async (work: Answer, word: string) => {
    setBusy(true);
    setFault(null);
    const r = await work.catch(() => LOST);
    setBusy(false);
    if (!r.ok) return setFault(r.error);
    setD(r.data);
    setWrite(false);
    setSure(false);
    setSay(word);
  };
  const m = d.mine;
  const wrong = fault ? (
    <p role="alert" className="type-small text-status-alert-fg">
      {fault}
    </p>
  ) : null;
  const said = (
    <p role="status" className="type-small font-semibold empty:hidden">
      {say}
    </p>
  );
  if ((d.ask || d.open) && (!m || write))
    return (
      <div className="flex min-w-0 flex-col gap-5">
        {said}
        <Write key={m?.sentAt ?? "new"} d={d} busy={busy} onSend={(b) => void run(actions.save(b), "Thank you. The VIBHA team reads it first.")} onBack={m ? () => setWrite(false) : undefined} />
        {wrong}
      </div>
    );
  if (!m) return <EmptyLine title="Nothing here yet">These questions come after your first case is accepted.</EmptyLine>;
  return (
    <div className="flex min-w-0 flex-col gap-5">
      {said}
      {m.pending ? (
        <Card className="flex min-w-0 flex-col gap-3">
          <h2 className="type-h3">May the website show this shorter text?</h2>
          <p className="type-small text-muted-foreground">{m.pending.name ? `With the name ${m.pending.name}.` : "Without your name."} Without your yes it is not shown.</p>
          {WORDS_QUESTIONS.map((q) => (m.pending!.use[q.id] ? <Said key={q.id} title={q.text} text={m.pending!.use[q.id]!} /> : null))}
          <span className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} className={primaryButton} onClick={() => void run(actions.answer({ rev: m.rev, yes: true }), "It is on the website now.")}>
              Yes, show this
            </button>
            <button type="button" disabled={busy} className={quietButton} onClick={() => void run(actions.answer({ rev: m.rev, yes: false }), "It is not shown.")}>
              No
            </button>
          </span>
        </Card>
      ) : m.shown ? (
        <Card className="flex min-w-0 flex-col gap-3">
          <h2 className="type-h3">{m.shown.name ? `On the website, as ${m.shown.name}` : "On the website, without your name"}</h2>
          {WORDS_QUESTIONS.map((q) => (m.shown!.use[q.id] ? <Said key={q.id} title={q.text} text={m.shown!.use[q.id]!} /> : null))}
        </Card>
      ) : (
        <p className="type-body font-semibold">{m.website ? "The VIBHA team reads it first. It is not on the website now." : "Only the VIBHA team can read this."}</p>
      )}
      <section className="flex min-w-0 flex-col gap-3">
        <h2 className="type-h3">What you wrote</h2>
        {WORDS_QUESTIONS.map((q) => (m.answers[q.id] ? <Said key={q.id} title={q.text} text={m.answers[q.id]} /> : null))}
      </section>
      {sure ? (
        <div role="group" aria-label="Take your words back?" className="flex min-w-0 flex-col gap-2">
          <p className="type-body font-semibold">Take your words back? They leave the website and are deleted here.</p>
          <span className="flex flex-wrap gap-2">
            <button type="button" autoFocus disabled={busy} className={quietButton} onClick={() => void run(actions.takeBack(), "Your words are deleted.")}>
              Take them back
            </button>
            <button type="button" disabled={busy} className={quietButton} onClick={() => setSure(false)}>
              Keep them
            </button>
          </span>
        </div>
      ) : (
        <span className="flex flex-wrap gap-2">
          <button type="button" disabled={busy} className={quietButton} onClick={() => { setSay(null); setWrite(true); }}>
            Change it
          </button>
          <button type="button" disabled={busy} className={quietButton} onClick={() => setSure(true)}>
            Take it back
          </button>
        </span>
      )}
      {wrong}
    </div>
  );
}

function Said({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex min-w-0 flex-col">
      <span className="type-small text-muted-foreground">{title}</span>
      <span className="type-body whitespace-pre-line [overflow-wrap:anywhere]">{text}</span>
    </div>
  );
}

function Write({ d, busy, onSend, onBack }: { d: MyWordsPage; busy: boolean; onSend: (b: MyWordsBody) => void; onBack?: () => void }) {
  const was = d.mine;
  const [a, setA] = React.useState<WordsAnswers>(was?.answers ?? { afraid: "", can: "", tell: "" });
  const [who, setWho] = React.useState<"team" | "web" | null>(was ? (was.website ? "web" : "team") : null);
  const [name, setName] = React.useState<WordsName | null>(was?.website ? was.name : null);
  const [adult, setAdult] = React.useState(false);
  const web = who === "web";
  const missing = !WORDS_QUESTIONS.some((q) => a[q.id].trim()) ? "Answer one question." : !who ? "Choose who may read it." : web && !name ? "Choose the name beside it." : web && !adult ? "Only people who are 18 or older can give words for the website." : null;
  return (
    <form
      className="flex min-w-0 flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (!missing) onSend({ answers: a, name: (web && name) || "none", website: web, adult: web && adult });
      }}
    >
      <p className="type-small text-muted-foreground">Answer one or all. Please write nothing about a patient.</p>
      {WORDS_QUESTIONS.map((q) => (
        <label key={q.id} className="flex min-w-0 flex-col gap-1.5">
          <span className={labelClass}>{q.text}</span>
          <textarea rows={4} maxLength={1000} value={a[q.id]} onChange={(e) => setA({ ...a, [q.id]: e.target.value })} className={cn(fieldClass, "h-auto min-h-28 py-2")} />
        </label>
      ))}
      <Choices label="Who may read it?" value={who} onChange={setWho} options={[{ id: "team", label: "Only the VIBHA team" }, { id: "web", label: "Also visitors of the website" }]} />
      {web ? (
        <>
          <Choices label="Which name stands beside it?" value={name} onChange={setName} options={[{ id: "full", label: d.fullName ?? "My full name" }, { id: "first", label: d.firstName ? `Only ${d.firstName}` : "Only my first name" }, { id: "none", label: "No name" }]} />
          <label className="flex min-h-11 items-center gap-3 type-body font-semibold">
            <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} className="size-5 shrink-0" />I am 18 or older
          </label>
          <p className="type-small text-muted-foreground">The VIBHA team reads it first. When they leave words out, you read the shorter text and say yes or no before anybody sees it. You can take it back here at any time.</p>
        </>
      ) : null}
      {missing ? <p className="type-small text-muted-foreground">{missing}</p> : null}
      <span className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy || !!missing} className={primaryButton}>
          {busy ? "Sending" : "Send"}
        </button>
        {onBack ? (
          <button type="button" disabled={busy} className={quietButton} onClick={onBack}>
            Leave it as it was
          </button>
        ) : null}
      </span>
    </form>
  );
}
