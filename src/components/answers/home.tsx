"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Fold, ProgressRing, Row, RowList, Section, chipClass, chipRow, fieldClass, labelClass, primaryButton, textButton } from "@/components/ds";
import { cardsForDrafts } from "@/lib/prep/written-actions";
import type { MineRow, WrittenHome } from "@/lib/prep/written-home";
import { useIdList } from "@/lib/prep/long-store";
import { localWork } from "@/lib/prep/written-store";
import type { Mark, WrittenKind } from "@/lib/prep/written";
import { cn } from "@/lib/utils";
import { panel } from "./parts";

export const answerHref = (kind: WrittenKind, id: string) => `/prep/written/${kind}/${id}`;

const SIZES: Record<WrittenKind, { id: string; label: string }[]> = {
  long: [{ id: "", label: "Any" }, { id: "10", label: "10" }, { id: "15", label: "15" }, { id: "20", label: "20" }],
  short: [{ id: "", label: "A mix" }, { id: "line", label: "One line" }, { id: "lines", label: "3 to 5 lines" }, { id: "points", label: "5 key points" }],
};

/** "4 of 7 points", with the first try beside it once there is progress to see. */
export function progressLine(r: Pick<MineRow, "first" | "last" | "writing" | "tries">): string {
  const pct = (m: Mark | null) => (m && m.total ? Math.round((m.covered / m.total) * 100) : null);
  const a = pct(r.first);
  const b = pct(r.last);
  if (b === null) return r.writing ? "Not checked yet" : "Checked";
  return r.tries > 1 && a !== null && a !== b ? `${a}% then ${b}%` : `${b}% of the points`;
}

/** A question as a row title: two lines at most, so the list stays easy to scan. */
const Ask = ({ children }: { children: string }) => <span className="line-clamp-2">{children}</span>;

/** Choose and start (one question opens at once), go on with one, or go back to a weak one. */
export function AnswersHome({ home, owner, subject = "" }: { home: WrittenHome; owner: string; subject?: string }) {
  const [sub, setSub] = React.useState(home.subjects.some((s) => s.id === subject) ? subject : "");
  const [topic, setTopic] = React.useState("");
  const [size, setSize] = React.useState("");
  const [local, setLocal] = React.useState<MineRow[]>([]);
  const saved = useIdList(owner, "saved");
  const again = useIdList(owner, "again");
  // The two lists from before. A question leaves them once its answer is marked.
  const finished = new Set(home.mine.filter((m) => m.last).map((m) => m.id));
  const kept = home.kind === "long" ? [...new Set([...again, ...saved])].filter((id) => !finished.has(id)) : [];
  const [marked, setMarked] = React.useState<{ id: string; question: string; subjectTitle: string }[]>([]);
  const topics = home.subjects.find((s) => s.id === sub)?.topics ?? [];
  const known = home.mine.map((m) => m.id).join(",");
  const keptKey = kept.join(",");

  // Work that is on this device only (written before answers were saved on the server, or offline).
  React.useEffect(() => {
    const have = new Set(known.split(","));
    const mine = localWork(owner).filter((x) => x.kind === home.kind && !have.has(x.item));
    const ids = keptKey ? keptKey.split(",") : [];
    if (!mine.length && !ids.length) return;
    let live = true;
    cardsForDrafts([...mine, ...ids.map((item) => ({ kind: "long", item }))]).then(
      (cards) => {
        if (!live) return;
        const by = new Map(cards.map((c) => [c.id, c]));
        setLocal(mine.flatMap((x) => (by.has(x.item) ? [{ ...by.get(x.item)!, tries: x.tries, at: x.at, first: x.first, last: x.last, writing: x.writing }] : [])));
        setMarked(ids.flatMap((id) => by.get(id) ?? []));
      },
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [owner, home.kind, known, keptKey]);

  const mine = [...home.mine, ...local].sort((a, b) => b.at - a.at);
  const open = mine.filter((m) => m.writing);
  const done = mine.filter((m) => !m.writing);
  const rows = (list: readonly MineRow[], label: string) => (
    <RowList label={label}>
      {list.map((m) => (
        <Row
          key={m.id}
          href={answerHref(m.kind, m.id)}
          title={<Ask>{m.question}</Ask>}
          meta={`${m.subjectTitle} · ${progressLine(m)}`}
          trailing={m.last?.total ? <ProgressRing pct={(m.last.covered / m.last.total) * 100} label="Points you had" /> : undefined}
        />
      ))}
    </RowList>
  );

  return (
    <>
      <form action="/prep/written/open" method="get" className={cn(panel, "flex flex-col gap-5 p-4 sm:p-6")}>
        <input type="hidden" name="kind" value={home.kind} />
        <input type="hidden" name={home.kind === "long" ? "marks" : "shape"} value={size} />
        <div className="grid min-w-0 gap-4 sm:grid-cols-2">
          <div className="min-w-0 space-y-1.5">
            <label htmlFor="pick-subject" className={labelClass}>
              Subject
            </label>
            <select id="pick-subject" name="subject" value={sub} onChange={(e) => (setSub(e.target.value), setTopic(""))} className={fieldClass}>
              <option value="">Any subject</option>
              {home.subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>
          {topics.length > 1 ? (
            <div className="min-w-0 space-y-1.5">
              <label htmlFor="pick-topic" className={labelClass}>
                Topic
              </label>
              <select id="pick-topic" name="topic" value={topic} onChange={(e) => setTopic(e.target.value)} className={fieldClass}>
                <option value="">Any topic</option>
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </div>
        <div role="group" aria-labelledby="pick-size" className="min-w-0 space-y-2">
          <p id="pick-size" className={labelClass}>
            {home.kind === "long" ? "Marks" : "Kind"}
          </p>
          <div className={chipRow}>
            {SIZES[home.kind].map((o) => (
              <button key={o.id} type="button" aria-pressed={size === o.id} onClick={() => setSize(o.id)} className={chipClass(size === o.id)}>
                {o.label}
              </button>
            ))}
          </div>
        </div>
        <button type="submit" className={cn(primaryButton, "sm:self-start")}>
          Give me a question <ArrowRight aria-hidden />
        </button>
        {home.kind === "long" && sub && topic ? (
          <Link href={`/prep/${sub}/long/${topic}`} className={cn(textButton, "self-start")}>
            See every question in this topic
          </Link>
        ) : null}
      </form>

      {home.starters.length && !mine.length ? (
        <Section id="start" title="Or start with one of these">
          <RowList label="Or start with one of these">
            {home.starters.map((d) => (
              <Row key={d.id} href={answerHref(d.kind, d.id)} title={<Ask>{d.question}</Ask>} meta={d.subjectTitle} />
            ))}
          </RowList>
        </Section>
      ) : null}
      {open.length ? <Section id="go-on" title="Go on writing">{rows(open.slice(0, 5), "Go on writing")}</Section> : null}
      {home.due.length ? (
        <Section id="due" title="Try these again">
          <RowList label="Try these again">
            {home.due.map((d) => (
              <Row key={d.id} href={answerHref(d.kind, d.id)} title={<Ask>{d.question}</Ask>} meta={d.subjectTitle} />
            ))}
          </RowList>
        </Section>
      ) : null}
      {marked.length ? (
        <Fold title="Questions you saved">
          <RowList label="Questions you saved">
            {marked.map((d) => (
              <Row key={d.id} href={answerHref("long", d.id)} title={<Ask>{d.question}</Ask>} meta={d.subjectTitle} />
            ))}
          </RowList>
        </Fold>
      ) : null}
      {done.length ? <Section id="mine" title="Your answers">{rows(done, "Your answers")}</Section> : null}
    </>
  );
}
