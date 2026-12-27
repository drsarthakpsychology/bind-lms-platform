import type { V } from "./frame";
import { CALL } from "./words";

/**
 * "Ask for a call": name, phone, how. The same form on the homepage and on
 * /waitlist, inside a section with the id "call" (public/front/site.js). Works
 * without a script too: src/app/api/front/call/route.ts answers with a page.
 * It lands in the admin's enquiries. No terms are accepted here: the refund
 * rule is accepted when somebody pays.
 */
export function CallForm({ v }: V) {
  return (
    <div className="c-call">
      <form action="/api/front/call" method="post">
        <label><span>Name</span><input name="name" type="text" autoComplete="name" autoCapitalize="words" required minLength={2} maxLength={80} /></label>
        <p className="c-fault" id="fault-name" data-fault="name" role="alert" hidden />
        <label><span>Phone number</span><input name="phone" type="tel" autoComplete="tel" inputMode="tel" required maxLength={24} /></label>
        <p className="c-fault" id="fault-phone" data-fault="phone" role="alert" hidden />
        {/* A trap for robots: people never see it, and a filled one is thrown away. */}
        <label className="c-trap" aria-hidden>Website<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label>
        <fieldset>
          <legend>How do you want to join?</legend>
          <div className="pick">
            <label><input type="radio" name="how" value="person" defaultChecked /><span>In person</span></label>
            <label><input type="radio" name="how" value="online" /><span>Online</span></label>
          </div>
        </fieldset>
        <p className="c-fault" data-note="" data-failed={CALL.failed} role="alert" hidden><span data-said="" /> <a href={v.phone.href}>{v.phone.text}</a></p>
        <button type="submit" className="btn btn-blue" data-label="Ask for a call">Ask for a call</button>
        <p className="soft">{CALL.promise}</p>
      </form>
      <p className="c-done" data-done="" tabIndex={-1} hidden>{CALL.thanks}</p>
    </div>
  );
}
