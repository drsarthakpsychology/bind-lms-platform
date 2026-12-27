import { asks, feeText, withText } from "../../../public/front/fee.js";
import { Chat } from "./icons";

/**
 * "Get your exact fee in one message": three taps write a WhatsApp message.
 * This part is only markup, so it works in every page and before any script:
 * the button then opens the chat with the question alone. To make it live,
 * the homepage's own script calls wireFee(); a normal page uses
 * <FeeHelperLive> from ./fee-helper-live instead.
 */
export function FeeHelper({ cohort, whatsapp, hours, id = "fee" }: { cohort: string | null; whatsapp: string; /** The hours to choose from (the view's `hours`). */ hours: number[]; /** Different for each helper on one page. */ id?: string }) {
  const first = feeText(cohort, [-1, -1, -1]);
  return (
    <form className="f-fee" data-fee="" data-cohort={cohort ?? ""} data-wa={whatsapp} data-hours={hours.join(",")} action="#fees">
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
      <div className="f-chat">
        <p className="f-chat-to">Your message</p>
        <p className="f-said" data-fee-said="">
          {first.trim()} ...
        </p>
      </div>
      <a className="btn btn-lime" data-fee-go="" target="_blank" rel="noopener" href={withText(whatsapp, first)}>
        <Chat />
        Write on WhatsApp
      </a>
    </form>
  );
}
