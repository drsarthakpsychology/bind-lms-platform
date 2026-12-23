import { PageFrame, Row, RowList } from "@/components/ds";
import { ListHead } from "@/components/play/parts";
import { uiV2 } from "@/lib/ui/v2-server";
import { PREP_SHORT } from "@/lib/prep/catalog";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BookOpen, ListChecks, PenLine } from "lucide-react";
import { EmptyState } from "@/components/design-system/empty-state";
import { requireFeature } from "@/lib/flags";
import { learnHrefFor } from "@/lib/prep/bank";
import { OPTIONAL_SUBJECTS, SUBJECT_TITLE, isSubject } from "@/lib/prep/catalog";
import { loadSubject } from "@/lib/prep/path";
import { longTopicsFor } from "@/lib/prep/long-server";
import { BackToPrep, ListRow, PrepFrame, bigCount, btnPlain, pctText } from "../ui";
import { prepViewer } from "../viewer";

export async function generateMetadata({ params }: { params: Promise<{ subject: string }> }): Promise<Metadata> {
  const { subject } = await params;
  return { title: isSubject(subject) ? SUBJECT_TITLE[subject] : "Exam practice" };
}

/**
 * /prep/<subject>: its topics, each with how many questions and your percent
 * right; tap one to start a set of 10. Then writing practice in this subject.
 */
export default async function SubjectPage({ params, searchParams }: { params: Promise<{ subject: string }>; searchParams: Promise<{ tab?: string | string[] }> }) {
  await requireFeature("learn");
  const { subject } = await params;
  if (!isSubject(subject)) notFound();
  // The old Long answers tab: its links keep working.
  if ((await searchParams).tab === "long") redirect(`/prep/long?subject=${subject}`);
  const me = await prepViewer();
  const { topics, stats } = await loadSubject(me.id, subject);
  const writes = longTopicsFor(subject).length > 0;
  const title = subject === "ugc-paper1" ? "General paper: teaching, research and reasoning" : SUBJECT_TITLE[subject];

  if (await uiV2()) {
    return (
      <PageFrame width="reading">
        <ListHead
          back={{ href: "/prep", label: PREP_SHORT }}
          tag={OPTIONAL_SUBJECTS.has(subject) ? "Optional" : undefined}
          title={title}
          lead={[bigCount(stats.total, "questions"), stats.answered ? `${stats.answered} answered` : "", stats.answered ? pctText(stats) : ""].filter(Boolean).join(" · ") || undefined}
        />
        <div className="flex min-w-0 flex-col gap-4">
          {topics.length ? (
            <RowList label="Topics">
              {topics.map((t) => (
                <Row key={t.id} href={t.href} title={t.title} meta={t.stats.answered ? `${t.stats.answered} answered` : bigCount(t.stats.total, "questions")} trailing={pctText(t.stats)} />
              ))}
            </RowList>
          ) : (
            <p className="type-body text-muted-foreground">Questions for this subject are being added.</p>
          )}
        </div>
        <RowList>
          {writes ? <Row href={`/prep/long?subject=${subject}`} icon={<PenLine />} title="Long answers" meta="Plan, write, check, improve" /> : null}
          {writes ? <Row href={`/prep/short?subject=${subject}`} icon={<PenLine />} title="Short answers" meta="About three minutes each" /> : null}
          <Row href={learnHrefFor(subject)} icon={<BookOpen />} title="Read the notes in Study" />
        </RowList>
      </PageFrame>
    );
  }

  return (
    <PrepFrame>
      <BackToPrep />
      <header className="space-y-2">
        {OPTIONAL_SUBJECTS.has(subject) ? <p className="w-fit rounded-full border-2 border-dashed border-foreground/60 px-2 py-0.5 text-xs font-bold text-muted-foreground">Optional</p> : null}
        <h1 className="text-h1 text-balance [overflow-wrap:anywhere]">{title}</h1>
                  <p className="text-muted-foreground">
            {[bigCount(stats.total, "questions"), stats.answered ? `${stats.answered} answered` : "", stats.answered ? pctText(stats) : ""].filter(Boolean).join(" · ")}
          </p>
      </header>


      {topics.length ? (
        <ul className="space-y-2" aria-label="Topics">
          {topics.map((t) => (
            <li key={t.id}>
              <ListRow href={t.href} title={t.title} sub={t.stats.answered ? `${t.stats.answered} answered` : bigCount(t.stats.total, "questions")} side={pctText(t.stats)} stats={t.stats} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState row icon={<ListChecks className="size-5" />} title="Questions for this subject are being added." />
      )}

      {writes ? <ListRow href={`/prep/long?subject=${subject}`} title="Long answers" sub="Plan, write, check, improve" /> : null}
      {writes ? <ListRow href={`/prep/short?subject=${subject}`} title="Short answers" sub="About three minutes each" /> : null}

      <Link href={learnHrefFor(subject)} className={btnPlain}>
        <BookOpen className="size-4" aria-hidden /> Read the notes in Study
      </Link>
    </PrepFrame>
  );
}
