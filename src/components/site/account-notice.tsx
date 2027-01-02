import { Head, Part } from "@/components/front/parts";
import { PlainPage, siteView } from "@/components/front/plain-page";
import { withText } from "../../../public/front/fee.js";

/**
 * Access ended or paused, in the look of the public website: what happened in
 * one line, then the one way forward, a message to us.
 */
export async function AccountNotice({ title, text }: { title: string; text: string }) {
  const v = await siteView();
  return (
    <PlainPage v={v} path="/login">
      <Head path="/login" word="VIBHA" title={title} answer={text} />
      <Part title="What now?">
        <a className="btn btn-lime f-go" href={withText(v.whatsapp, "Hi VIBHA, my question is: ")} target="_blank" rel="noopener">Message us on WhatsApp</a>
        <ul className="f-ways">
          <li><a href={v.phone.href}>Call {v.phone.text}</a></li>
          <li><a href="/login">Log in</a></li>
        </ul>
      </Part>
    </PlainPage>
  );
}
