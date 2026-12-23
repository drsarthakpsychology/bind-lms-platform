import { AnswersHome } from "@/components/answers/home";
import { BackLink, PageFrame, TabRow } from "@/components/ds";
import { PREP_SHORT } from "@/lib/prep/catalog";
import { writtenHome } from "@/lib/prep/written-home";
import type { WrittenKind } from "@/lib/prep/written";
import { prepViewer } from "../viewer";

/** The start page of Long answers and Short answers: the same page, one tab each. */
export async function AnswersPage({ kind, subject }: { kind: WrittenKind; subject?: string }) {
  const me = await prepViewer();
  const home = await writtenHome(me.id, kind);
  return (
    <div className="space-y-2">
      <BackLink href="/prep">{PREP_SHORT}</BackLink>
      <PageFrame title={kind === "long" ? "Long answers" : "Short answers"} lead={kind === "long" ? "Plan it, write it, check it, then make it better." : "Three minutes each. Answer, then see what you missed."}>
        <TabRow
          label="Answers"
          current={kind}
          tabs={[
            { id: "long", label: "Long", href: "/prep/long" },
            { id: "short", label: "Short", href: "/prep/short" },
          ]}
        />
        <AnswersHome key={kind} home={home} owner={me.id} subject={subject} />
      </PageFrame>
    </div>
  );
}
