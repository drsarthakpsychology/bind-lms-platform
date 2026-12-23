import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LongDesk, ShortDesk } from "@/components/answers/desk";
import { BackLink, PageFrame } from "@/components/ds";
import { requireFeature } from "@/lib/flags";
import { cleanItemId, isKind } from "@/lib/prep/written";
import { answerSections, minutesFor, writtenItem } from "@/lib/prep/written-items";
import { loadTries, myReviews, photoUrls } from "@/lib/prep/written-server";
import { LongAnswerBody } from "../../../long-ui";
import { prepViewer } from "../../../viewer";

type Props = { params: Promise<{ kind: string; id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

async function find(params: Props["params"]) {
  const { kind, id } = await params;
  const item = cleanItemId(decodeURIComponent(id));
  return isKind(kind) && item ? writtenItem(kind, item) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const x = await find(params);
  return { title: x?.kind === "short" ? "Short answer" : "Long answer" };
}

/** /prep/written/<long or short>/<id>: one question. Long: plan, write, check, improve. Short: one screen. */
export default async function WrittenQuestionPage({ params, searchParams }: Props) {
  await requireFeature("learn");
  const item = await find(params);
  if (!item) notFound();
  const me = await prepViewer();
  const [tries, reviews, q] = await Promise.all([loadTries(me.id, item.kind, item.id), myReviews(me.id, item.kind, item.id), searchParams]);
  const urls = await photoUrls(me.id, tries.flatMap((t) => t.photos?.v ?? []));
  const next = new URLSearchParams({ kind: item.kind });
  for (const k of ["subject", "topic", "marks", "shape"]) if (typeof q[k] === "string") next.set(k, q[k]);
  next.set("not", item.id);
  const minutes = minutesFor(item);
  const Desk = item.kind === "long" ? LongDesk : ShortDesk;
  return (
    <div className="space-y-2">
      <BackLink href={`/prep/${item.kind}`}>{item.kind === "long" ? "Long answers" : "Short answers"}</BackLink>
      <PageFrame>
        <header className="space-y-2">
          <p className="type-small text-muted-foreground">
            {item.subjectTitle} · {item.marks} marks · about {minutes} minutes{item.shape === "long" ? ` · ${item.points.length} points to cover` : ""}
          </p>
          <h1 className="type-h2 text-balance [overflow-wrap:anywhere]">{item.question}</h1>
        </header>
        <Desk
          key={`${item.kind}:${item.id}`}
          owner={me.id}
          item={item}
          minutes={minutes}
          tries={tries}
          reviews={reviews}
          photoUrls={urls}
          next={`/prep/written/open?${next}`}
          sections={answerSections(item.kind, item.id).map((s) => ({ heading: s.heading, covers: s.covers, node: <LongAnswerBody blocks={s.blocks} visuals={s.visuals} /> }))}
        />
      </PageFrame>
    </div>
  );
}
