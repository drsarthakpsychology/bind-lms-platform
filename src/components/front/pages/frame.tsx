import { HelpLine } from "../help-line";
import type { FrontView } from "@/lib/front/facts";
import { seatText, withText } from "../../../../public/front/fee.js";
import { Chat, Cross } from "../icons";
import { HEADLINE, LINKS } from "../words";
import { GO } from "./parts";

export type V = { v: FrontView };

/** The one main button. It opens the small panel; without a script it opens WhatsApp itself. */
export function WhatsApp({ v, className = "" }: V & { className?: string }) {
  return (
    <a className={`btn btn-lime ${className}`} data-join="" target="_blank" rel="noopener" href={withText(v.whatsapp, seatText(v.batch, "person").replace(", in person in Ahmedabad", ""))}>
      <Chat />
      Write on WhatsApp
    </a>
  );
}

const BOTTOM = [
  { href: LINKS.fees, label: "Fees and dates" },
  { href: LINKS.how, label: "How the clinic works" },
  { href: LINKS.certificate, label: "Certificate and letter" },
  { href: LINKS.doctors, label: "Doctors" },
  { href: LINKS.syllabus, label: "Syllabus" },
  { href: LINKS.parents, label: "For parents" },
  { href: LINKS.free, label: "Free self-checks" },
  { href: LINKS.policies, label: "Policies" },
] as const;

/**
 * Top, phone bar, bottom and panel: the same classes and look as the homepage
 * (src/components/front/home.tsx, styles/shell.ts).
 * `close={false}` leaves out the blue end with the button; `bar` puts something
 * else in the phone bar (the free page sells nothing: there it is the help line).
 */
export function Frame({ v, path, close = true, bar, children }: V & { path: string; close?: boolean; bar?: React.ReactNode; children: React.ReactNode }) {
  const here = (href: string) => (href === path ? ("page" as const) : undefined);
  return (
    <>
      <a className="skip" href="#text">Go to the text</a>
      <header className="v-top">
        <a className="v-brand" href={GO.home} aria-label={`${v.name}, home`}>VIBHA</a>
        <nav aria-label="Main">
          <a className="v-wide" href="/fees" aria-current={here("/fees")}>Get my fee</a>
          <a className="v-wide" href="/doctors" aria-current={here("/doctors")}>Doctors</a>
          <a href="/login">Login</a>
          {bar ? null : <WhatsApp v={v} className="v-stick" />}
        </nav>
      </header>

      <main id="text">{children}</main>

      {close ? (
        <section className="p-close" aria-labelledby="close-title">
          <h2 id="close-title"><span>{HEADLINE[0]}</span> <span>{HEADLINE[1]}</span></h2>
          <p>In person you interview real patients. Online you join the live discussions.</p>
          <WhatsApp v={v} />
          <p>No WhatsApp? Call <a href={v.phone.href}>{v.phone.text}</a>.</p>
        </section>
      ) : null}

      <footer className="v-foot">
        <p className="v-brand">VIBHA</p>
        <nav aria-label="More pages">
          {BOTTOM.map((l) => <a key={l.href} href={l.href} aria-current={here(l.href)}>{l.label}</a>)}
        </nav>
        <address>
          {v.address ? <span>{v.address}</span> : null}
          <a href={v.phone.href}>{v.phone.text}</a>
        </address>
        <p>The people in our drawings are invented. We never show a patient.</p>
        <HelpLine />
      </footer>

      <div className="v-bar">
        {bar ?? (
          <>
            <WhatsApp v={v} />
            {path === "/fees" ? <a className="btn btn-white" href={v.phone.href}>Call Kavya</a> : <a className="btn btn-white" href="/fees">Get my fee</a>}
          </>
        )}
      </div>

      <dialog className="v-panel" id="join" aria-labelledby="join-title">
        <div className="v-in">
          <div className="v-ph">
            <h2 id="join-title">How do you want to join?</h2>
            <button type="button" className="v-x" data-close="" aria-label="Close"><Cross /></button>
          </div>
          <div className="v-two">
            <a className="btn btn-lime" target="_blank" rel="noopener" href={withText(v.whatsapp, seatText(v.batch, "person"))}>In person in Ahmedabad</a>
            <a className="btn btn-lime" target="_blank" rel="noopener" href={withText(v.whatsapp, seatText(v.batch, "online"))}>Online</a>
          </div>
        </div>
      </dialog>
    </>
  );
}
