import { COLLEGE_KINDS, COLLEGE_STAGES, crmWord, nextWords, scoreOf, type CollegePage } from "@/lib/app-api/contract-crm";
import { personWhen } from "@/lib/crm/person-facts";
import { mobileDisplay } from "@/lib/phone";
import { AdminPage, Block, Empty, Facts, rowList } from "../../../_v2/kit";
import { CollegeDesk } from "./college-desk";

export const back = { href: "/admin/people/colleges", label: "Colleges" };

/** One college: what is next, what happened, and who to ask for. */
export function CollegeView({ page, today }: { page: CollegePage; today: string }) {
  const { college: c, notes, canWrite } = page;
  const score = scoreOf(c.score);
  return (
    <AdminPage title={c.name} lead={[c.city, crmWord(COLLEGE_STAGES, c.stage)].filter(Boolean).join(" · ")} back={back} actions={<CollegeDesk c={c} today={today} canWrite={canWrite} part="head" />}>
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-[var(--ds-6)] lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-[var(--ds-7)]">
        <Block title="What is next" className="lg:col-start-2 lg:row-start-1">
          {canWrite ? <CollegeDesk c={c} today={today} canWrite part="desk" /> : <Facts items={[{ label: "Stage", value: crmWord(COLLEGE_STAGES, c.stage) }, { label: "Next day", value: c.next ? nextWords(c.next, today) : "No day yet" }]} />}
        </Block>
        <Block title="What happened" className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          {notes.length ? (
            <ol className={rowList}>
              {notes.map((n) => (
                <li key={n.id} className="flex min-w-0 flex-col gap-1 py-3">
                  <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3">
                    <span className="type-small font-semibold">{n.title}</span>
                    <time className="shrink-0 type-small text-muted-foreground" dateTime={n.at}>{personWhen(n.at)}</time>
                  </div>
                  {n.body ? <p className="max-w-[70ch] type-small whitespace-pre-line text-muted-foreground [overflow-wrap:anywhere]">{n.body}</p> : null}
                </li>
              ))}
            </ol>
          ) : (
            <Empty>Nothing yet. A call or a note shows here.</Empty>
          )}
        </Block>
        <Block title="Details" className="lg:col-start-2 lg:row-start-2">
          <Facts
            items={[
              { label: "Contact person", value: [c.contact, c.role].filter(Boolean).join(", ") || "Not known yet" },
              { label: "Phone", value: c.phone ? (mobileDisplay(c.phone) ?? c.phone) : "Not known yet" },
              { label: "Email", value: c.email || "Not known yet" },
              { label: "Kind", value: crmWord(COLLEGE_KINDS, c.kind) || "Not set" },
              { label: "Score", value: score === null ? "Not answered yet" : `${score} of 10` },
            ]}
          />
        </Block>
      </div>
    </AdminPage>
  );
}
