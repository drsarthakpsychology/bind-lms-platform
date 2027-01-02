import { withText } from "../../../../public/front/fee.js";
import { CallForm } from "../call-form";
import { Frame, type V } from "../frame";
import { messageOf } from "../menu";
import { Head, Note, Part, Steps } from "../parts";
import { Photo } from "../photo";

/** /waitlist: "Ask for a call". The form comes first, the picture after it. The same short form as on the homepage. */
export function CallPage({ v }: V) {
  return (
    <Frame v={v} path="/waitlist">
      <Head path="/waitlist" word="Ask for a call" title="Shall we call you?" answer="Kavya answers you himself." lead={v.start ? `${v.start}.` : undefined} />

      <Part id="call" title="Your name and number" note={<>
        <Note title="Rather talk now?">Call <a className="p-keep" href={v.phone.href}>{v.phone.text}</a> or <a data-chat="" target="_blank" rel="noopener" href={withText(v.whatsapp, messageOf("/waitlist", v))}>write on WhatsApp</a>.</Note>
      </>}>
        <CallForm v={v} />
      </Part>

      <Photo id="483" className="p-wide" sizes="100vw" />

      <Part title="What happens then">
        <Steps items={[
          { title: "Talk to Kavya", text: "He tells you your exact fee." },
          { title: "Take your time", text: "A short visit first is free." },
          { title: "Confirm your seat", text: "It is yours when you pay and we confirm it by email." },
        ]} />
        <a className="p-go" href="/fees">Fees and dates</a>
      </Part>
    </Frame>
  );
}
