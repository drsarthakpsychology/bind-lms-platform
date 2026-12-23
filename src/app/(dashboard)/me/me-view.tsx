import { MessageCircle } from "lucide-react";
import type { HubGroup } from "@/components/navigation/v2-config";
import { PageFrame, Row, RowList, Section } from "@/components/ds";
import { HubGroups } from "@/components/ds/hub";
import { MyOpdTeamRow } from "@/components/clinic/my-schedule";
import { MeAccountRows, MeDisplayRows } from "./me-controls";

/**
 * Me, drawn from plain props (page.tsx loads them). Phones and narrow
 * windows: one column, who you are, then your places, help, display, account.
 * Wide (the page column is 768px or more): the places stay on the left and
 * help, display and account move to a narrow column on the right that stays
 * in view, so the screen is not one long phone-width list on a laptop. The
 * reading order is the same on both.
 */
export function MeView({
  name,
  email,
  roleWord,
  rollNumber,
  groups,
  whatsappHref,
  student,
  preview,
  blocks = false,
}: {
  /** The Blocks look: my OPD team is in the Clinic place, and display switches are in Settings. */
  blocks?: boolean;
  name: string | null;
  email: string | null;
  /** "Student", "Alumni", "Admin"... */
  roleWord: string;
  rollNumber: string | null;
  /** The rows this account may open (visibleGroups). */
  groups: HubGroup[];
  whatsappHref: string;
  student: boolean;
  /** An admin looking at the student side. */
  preview: boolean;
}) {
  return (
    <PageFrame area="me">
      <header className="ds-band flex min-w-0 items-center gap-4">
        <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full bg-[var(--area-deep)] type-h2 text-[var(--area-on-deep)]">
          {((name ?? email ?? "V").trim()[0] ?? "V").toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="type-h2 [overflow-wrap:anywhere]">{name ?? "Me"}</h1>
          {email ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{email}</p> : null}
          <p className="type-caption text-muted-foreground">
            {roleWord}
            {rollNumber ? (
              <>
                {" "}
                · <span className="type-num">{rollNumber}</span>
              </>
            ) : null}
          </p>
        </div>
      </header>

      <div className="@container min-w-0">
        <div data-me-columns className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-[var(--ds-section)] @3xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] @3xl:items-start @3xl:gap-x-12">
          {groups.length ? (
            <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
              {student && !preview && !blocks ? <MyOpdTeamRow /> : null}
              <HubGroups groups={groups} />
            </div>
          ) : null}

          <div className="flex min-w-0 flex-col gap-[var(--ds-section)] @3xl:sticky @3xl:top-[calc(var(--top-h)+var(--ds-5))]">
            <Section id="contact" title="Need a hand?">
              <RowList>
                <Row href={whatsappHref} external icon={<MessageCircle />} title="Message us on WhatsApp" meta="Login, video or payment trouble" />
              </RowList>
            </Section>

            {/* Blocks: these switches live in Settings, one row above; only someone without Settings gets them here. */}
            {blocks && groups.some((g) => g.rows.some((r) => r.href === "/settings")) ? null : (
              <Section id="display" title="Display">
                <MeDisplayRows student={student} />
              </Section>
            )}

            <Section id="account" title="Account">
              <MeAccountRows preview={preview} />
            </Section>
          </div>
        </div>
      </div>
    </PageFrame>
  );
}
