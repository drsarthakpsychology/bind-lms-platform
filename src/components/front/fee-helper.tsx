import { asks, feeText, withText } from "../../../public/front/fee.js";

/**
 * "What does it cost?": three taps write a WhatsApp message. Only markup, so it
 * stands before any script: the button then opens the chat with the question
 * alone. public/front/fee.js puts the chosen things into this button and into
 * every other WhatsApp button of the page. On a phone the button of the bar is
 * the one to press, so this one is only drawn on a laptop.
 */
export function FeeHelper({ cohort, whatsapp, hours, id = "fee" }: { cohort: string | null; whatsapp: string; /** The hours to choose from (the view's `hours`). */ hours: number[]; /** Different for each helper on one page. */ id?: string }) {
  const first = feeText(cohort, [-1, -1, -1]);
  return (
    <form className="f-fee" id="fee" aria-label="Get your exact fee" data-fee="" data-cohort={cohort ?? ""} data-wa={whatsapp} data-hours={hours.join(",")} action="#fee">
      <div className="f-asks">
        {asks(hours).map((q) => (
          <fieldset key={q.id}>
            <legend>{q.ask}</legend>
            <div>
              {q.say.map(([label], i) => (
                <label key={label}>
                  <input type="radio" name={`${id}-${q.id}`} data-ask={q.id} value={i} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <div className="f-chat">
        <p className="f-chat-to">Kavya reads this on WhatsApp</p>
        <p className="f-said" data-fee-said="">{first.trim()} ...</p>
        <a className="btn btn-lime" data-fee-go="" target="_blank" rel="noopener" href={withText(whatsapp, first)}>Get my fee on WhatsApp</a>
      </div>
    </form>
  );
}
