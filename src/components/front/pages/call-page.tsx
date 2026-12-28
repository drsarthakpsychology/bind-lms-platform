import { withText } from "../../../../public/front/fee.js";
import { CallForm } from "../call-form";
import { Frame, type V } from "../frame";
import { messageOf } from "../menu";
import { Head, Note, Part, Steps } from "../parts";

/** /waitlist: the page every older "Request an invitation" link leads to. The same short form as on the homepage. */
export function CallPage({ v }: V) {
  return (
    <Frame v={v} path="/waitlist">
      <Head path="/waitlist" word="Ask for a call" photo="483" title="Shall we call you?" answer="Kavya answers you himself." lead={v.start ? `${v.start}.` : undefined} />

      <Part id="call" title="Your name and number" note={<>
        <Note title="Rather talk now?">Call <a className="p-keep" href={v.phone.href}>{v.phone.text}</a> or <a data-chat="" target="_blank" rel="noopener" href={withText(v.whatsapp, messageOf("/waitlist", v))}>write on WhatsApp</a>.</Note>
        <Note title="Under 18?">You must be 16 or over. Under 18, a parent or guardian must agree before you join.</Note>
      </>}>
        <CallForm v={v} />
      </Part>

      <Part title="What happens then">
        <Steps items={[
          { title: "Talk to Kavya", text: "Kavya Bothra is our Chief Operating Officer. He answers your questions and tells you your exact fee." },
          { title: "Take your time", text: "You may visit us first, for a short time and free." },
          { title: "Confirm your seat", text: "You choose online or in person and your hours. The seat is yours when you pay and we confirm it by email." },
        ]} />
        <a className="p-go" href="/fees">Fees and dates</a>
      </Part>
    </Frame>
  );
}
