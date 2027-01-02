import { MessageCircle } from "lucide-react";
import type { HubGroup } from "@/components/navigation/v2-config";
import { FileSignature, MessageCircleQuestion, PhoneCall, Settings } from "lucide-react";
import { PageFrame, Row, RowList, Section } from "@/components/ds";
import { HubGroups, HubTileGrid } from "@/components/ds/hub";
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
  words = null,
  parent = null,
}: {
  /** Marked as under 18 when joining: the signed yes is still needed, or no longer because they are 18 now. */
  parent?: "ask" | "turned_18" | null;
  /** The line under "My words about VIBHA", when this student may write or has written. */
  words?: string | null;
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
  // Blocks: the two things people come for are tiles, help is one list, settings sit with the account.
  const pick = (href: string) => (blocks ? groups.flatMap((g) => g.rows).find((r) => r.href === href) : undefined);
  const tiles = ["/progress", "/achievements"].map(pick).filter((r) => r !== undefined);
  const calls = pick("/calls");
  const doubts = pick("/doubts");
  const settings = pick("/settings");
  const moved = new Set([...tiles, calls, doubts, settings].map((r) => r?.href));
  const places = blocks ? groups.map((g) => ({ ...g, rows: g.rows.filter((r) => !moved.has(r.href)) })).filter((g) => g.rows.length) : groups;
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

      {parent ? (
        <RowList>
          {parent === "ask" ? (
            <Row href="/me/parents-yes" icon={<FileSignature />} title="We need a signed yes from your parent" meta="Print the letter, let them sign it, and give it to us" />
          ) : (
            <Row icon={<FileSignature />} title="You are 18 now" meta="We do not need a signed yes from your parent any more" />
          )}
        </RowList>
      ) : null}

      <div className="@container min-w-0">
        <div data-me-columns className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-[var(--ds-section)] @3xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] @3xl:items-start @3xl:gap-x-12">
          {places.length || tiles.length ? (
            <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
              {student && !preview && !blocks ? <MyOpdTeamRow /> : null}
              {tiles.length ? <HubTileGrid label="Your record" rows={tiles} /> : null}
              <HubGroups groups={places} />
            </div>
          ) : null}

          <div className="flex min-w-0 flex-col gap-[var(--ds-section)] @3xl:sticky @3xl:top-[calc(var(--top-h)+var(--ds-5))]">
            <Section id="contact" title={blocks ? "Help" : "Need a hand?"}>
              <RowList>
                {calls ? <Row href={calls.href} icon={<PhoneCall />} title={calls.label} meta="Book a call, or report a problem" /> : null}
                {doubts ? <Row href={doubts.href} icon={<MessageCircleQuestion />} title={doubts.label} /> : null}
                {words ? <Row href="/my-words" icon={<MessageCircle />} title="My words about VIBHA" meta={words} /> : null}
                <Row href={whatsappHref} external icon={<MessageCircle />} title="Message us on WhatsApp" meta="Login, video or payment trouble" />
              </RowList>
            </Section>

            {/* Blocks: these switches live in Settings, one row above; only someone without Settings gets them here. */}
            {blocks && settings ? null : (
              <Section id="display" title="Display">
                <MeDisplayRows student={student} />
              </Section>
            )}

            <Section id="account" title="Account">
              {/* One list: Settings ends in a line, so the rows under it do not start with another. */}
              <div className={settings ? "min-w-0 [&>ul+ul]:border-t-0" : "min-w-0"}>
                {settings ? <RowList><Row href={settings.href} icon={<Settings />} title={settings.label} meta="Dark mode, sound, password" /></RowList> : null}
                <MeAccountRows preview={preview} />
              </div>
            </Section>
          </div>
        </div>
      </div>
    </PageFrame>
  );
}
