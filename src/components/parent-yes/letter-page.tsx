import { PageFrame, Section } from "@/components/ds";
import { LEGAL } from "@/lib/legal-constants";
import { ParentLetter } from "./letter";
import { PrintLetter } from "./print-letter";
import s from "./letter.module.css";

/** The letter and the way back to us, from plain props (the page checks who may open it). */
export function ParentLetterPage({ name }: { name: string | null }) {
  return (
    <PageFrame title="A signed yes from your parent" back={{ href: "/me", label: "Me" }} lead="You were under 18 when you joined, so a parent or legal guardian must agree." area="me" width="reading" className={s.page}>
      <Section id="how" title="How to give it to us" className={s.screen}>
        <ol className="list-decimal space-y-1 pl-5 type-body">
          <li>Print the letter.</li>
          <li>Your parent or guardian reads it, ticks the boxes and signs.</li>
          <li>
            Hand it in at the clinic, or send a clear photo to VIBHA on WhatsApp:{" "}
            <a href={`https://wa.me/${LEGAL.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="font-semibold whitespace-nowrap text-link underline underline-offset-4">{LEGAL.phone}</a>
          </li>
        </ol>
        <PrintLetter />
      </Section>
      <ParentLetter name={name} />
    </PageFrame>
  );
}
