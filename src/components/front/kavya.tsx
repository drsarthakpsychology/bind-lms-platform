import { LEGAL } from "@/lib/legal-constants";
import type { V } from "./frame";
import { Photo } from "./photo";

export const KAVYA_ROLE = "Chief Operating Officer. Sales and marketing.";

/** The person who answers: his picture, what he does, his phone and his email. On the homepage and on Teachers. */
export function Kavya({ v, text }: V & { text: string }) {
  return (
    <div className="p-us">
      <Photo id="kavya" sizes="(min-width:1000px) 220px, 144px" alt="Kavya Bothra" />
      {/* one column that may become narrower than the email: at 320 px nothing slides sideways */}
      <div style={{ gridTemplateColumns: "minmax(0,1fr)" }}>
        <h3>Kavya Bothra</h3>
        <p>{KAVYA_ROLE}</p>
        <p>{text}</p>
        <a className="p-keep" href={v.phone.href}>{v.phone.text}</a>
        <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail.split("@")[0]}@<wbr />{LEGAL.contactEmail.split("@")[1]}</a>
      </div>
    </div>
  );
}
