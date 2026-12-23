import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { KEY } from "@/lib/prep/bank";
import { loadList } from "@/lib/prep/path";
import { toView } from "@/lib/prep/view";
import { QuestionRunner } from "./runner";
import { EmptySticker } from "@/components/reactions/graphics";
import { BackToPrep, PrepFrame, btnPlain } from "./ui";
import { prepViewer } from "./viewer";

/**
 * Saved questions, 10 at a time (never the whole list at once). Answer them
 * again, or show the answer. Wrong answers need no list: they come back by
 * themselves in Revise today.
 */
export async function RevisitPage({ page }: { page: number }) {
  const me = await prepViewer();
  const list = await loadList(me.id, "saved", page);
  const questions = list.ids.flatMap((id) => {
    const q = KEY.get(id);
    return q ? [toView(q)] : [];
  });
  const base = "/prep/saved";
  const pageHref = (p: number) => (p > 1 ? `${base}?page=${p}` : base);
  const nextPage = list.page < list.pages ? { href: pageHref(list.page + 1), label: "More" } : null;

  return (
    <PrepFrame>
      <BackToPrep />
      <header className="space-y-3">
        <h1 className="text-h1">Saved questions</h1>
        {list.total ? (
          <p className="text-sm text-muted-foreground">
            {list.total} {list.total === 1 ? "question" : "questions"}
          </p>
        ) : null}
      </header>

      <QuestionRunner
        key={`saved:${list.page}:${list.ids.join(",")}`}
        questions={questions}
        saved={list.saved}
        canSave={list.canSave && me.learner}
        preview={!me.learner}
        label="Saved questions"
        next={nextPage}
        again="reset"
        back={{ href: "/prep", label: "Back to Exam practice" }}
        empty={
          list.canSave ? (
            <EmptySticker soch="empty" sticker="pointing-cat" title="Nothing saved yet.">
              Save any question to keep it here.
            </EmptySticker>
          ) : (
            <p className="font-semibold">Your saved questions did not load on our side. Reload the page in a minute.</p>
          )
        }
      />

      {list.pages > 1 ? (
        <nav aria-label="Pages" className="flex flex-wrap items-center justify-between gap-2">
          {list.page > 1 ? (
            <Link href={pageHref(list.page - 1)} className={btnPlain}>
              <ArrowLeft className="size-4" aria-hidden /> Previous 10
            </Link>
          ) : (
            <span />
          )}
          <span className="text-sm font-semibold">
            Page {list.page}
          </span>
          {nextPage ? (
            <Link href={nextPage.href} className={btnPlain}>
              More <ArrowRight className="size-4" aria-hidden />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </PrepFrame>
  );
}

export function pageParam(raw: string | string[] | undefined): number {
  const n = Number(Array.isArray(raw) ? raw[0] : raw);
  return Number.isInteger(n) && n > 0 ? n : 1;
}
