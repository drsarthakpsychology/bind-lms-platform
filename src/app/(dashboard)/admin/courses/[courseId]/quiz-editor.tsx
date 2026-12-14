"use client";

import { Plus, Trash2, X } from "lucide-react";
import type { QuizDraft } from "@/lib/course/task-default";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 5;

function newId(): string {
  try {
    return `q-${crypto.randomUUID().slice(0, 8)}`;
  } catch {
    return `q-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function blankQuestion(): QuizDraft {
  return { id: newId(), q: "", options: ["", ""], answer: null, why: "" };
}

/**
 * The quiz writer for a lecture task: question, 2 to 5 options, the right one,
 * and an optional explanation. The right answers are checked and stored on
 * the server (assignment_quizzes, server key only); students get the
 * questions without them.
 */
export function QuizEditor({ value, onChange, idBase }: { value: QuizDraft[]; onChange: (next: QuizDraft[]) => void; idBase: string }) {
  const list = value.length ? value : [];
  const set = (i: number, patch: Partial<QuizDraft>) => onChange(list.map((q, j) => (j === i ? { ...q, ...patch } : q)));
  const remove = (i: number) => onChange(list.filter((_, j) => j !== i));

  return (
    <fieldset className="min-w-0 space-y-3">
      <legend className="text-small font-medium">Quiz questions</legend>
      {list.length === 0 ? <p className="text-caption text-muted-foreground">Add the first question.</p> : null}
      <ol className="space-y-3">
        {list.map((q, i) => {
          const n = i + 1;
          const qid = `${idBase}-q${i}`;
          return (
            <li key={q.id} className="min-w-0 space-y-2.5 rounded-md border-2 border-border bg-background p-3">
              <div className="flex items-start justify-between gap-2">
                <label htmlFor={qid} className="text-small font-semibold">
                  Question {n}
                </label>
                <Button type="button" variant="ghost" size="icon-sm" onClick={() => remove(i)} aria-label={`Remove question ${n}`}>
                  <Trash2 className="size-4" aria-hidden />
                </Button>
              </div>
              <Textarea id={qid} rows={2} value={q.q} onChange={(e) => set(i, { q: e.target.value })} placeholder="Write the question" />
              <div role="radiogroup" aria-label={`Options for question ${n}. Pick the right one.`} className="space-y-1.5">
                {q.options.map((opt, k) => {
                  const right = q.answer === k;
                  return (
                    <div key={k} className={cn("flex min-w-0 items-center gap-2 rounded-md border-2 px-2 py-1.5", right ? "border-foreground bg-status-success-bg" : "border-transparent")}>
                      <input
                        type="radio"
                        name={`${qid}-right`}
                        checked={right}
                        onChange={() => set(i, { answer: k })}
                        aria-label={`Option ${k + 1} is the right answer`}
                        className="size-4 shrink-0 accent-[#111111]"
                      />
                      <Input
                        value={opt}
                        onChange={(e) => set(i, { options: q.options.map((o, m) => (m === k ? e.target.value : o)) })}
                        placeholder={`Option ${k + 1}`}
                        aria-label={`Question ${n}, option ${k + 1}`}
                        className="min-w-0 flex-1"
                      />
                      {q.options.length > MIN_OPTIONS ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Remove option ${k + 1}`}
                          onClick={() => {
                            const options = q.options.filter((_, m) => m !== k);
                            const answer = q.answer === null ? null : q.answer === k ? null : q.answer > k ? q.answer - 1 : q.answer;
                            set(i, { options, answer });
                          }}
                        >
                          <X className="size-4" aria-hidden />
                        </Button>
                      ) : null}
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {q.options.length < MAX_OPTIONS ? (
                  <Button type="button" variant="outline" size="sm" onClick={() => set(i, { options: [...q.options, ""] })}>
                    <Plus className="size-3.5" aria-hidden />
                    Add an option
                  </Button>
                ) : null}
                <span className={cn("text-caption", q.answer === null ? "font-semibold text-status-pending-fg" : "text-muted-foreground")}>
                  {q.answer === null ? "Tick the right option." : `Right answer: option ${q.answer + 1}.`}
                </span>
              </div>
              <Input value={q.why} onChange={(e) => set(i, { why: e.target.value })} placeholder="Why it is right (optional, shown after the quiz)" aria-label={`Question ${n}, explanation`} />
            </li>
          );
        })}
      </ol>
      <Button type="button" variant="secondary" size="sm" onClick={() => onChange([...list, blankQuestion()])}>
        <Plus className="size-3.5" aria-hidden />
        Add a question
      </Button>
    </fieldset>
  );
}
