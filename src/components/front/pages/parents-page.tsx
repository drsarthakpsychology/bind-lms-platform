import { CANONICAL_ORIGIN } from "@/lib/seo/canonical-host";
import { withText } from "../../../../public/front/fee.js";
import { Frame, type V } from "../frame";
import { messageOf } from "../menu";
import { Facts, GO, Head, Note, Part, Ticks } from "../parts";
import { Photo } from "../photo";
import { CALL_KAVYA, NOT_RCI } from "../words";

const SHARE = `This is the psychology internship I want to join. This page is for parents: ${CANONICAL_ORIGIN}/parents`;

/** /parents: a page to send home. Nothing is folded: phone, address, refund, safety, who leads and consent are read without a tap. */
export function ParentsPage({ v }: V) {
  const map = v.address && `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${v.name}, ${v.address}`)}`;
  return (
    <Frame v={v} path="/parents">
      <Head path="/parents" photo="group" caption="Students in the classroom." answer="In person, always in a group, never alone with a patient."
        lead="This is a psychology internship in Ahmedabad and online. In person, students talk to patients in a small group, and a psychiatrist corrects their work. Online, they join live discussions at the weekend."
      />

      <Part id="first" title="What you want to know first" note={<>
        <Note title="Come and look">A short visit is free, before anybody pays. Ask Kavya for a day.</Note>
        <Note title="Money back?">Fees are not refundable once paid. If we cancel the batch before it starts and offer no other, you get the full amount back, nothing taken away. <a href={GO.refund}>The whole rule</a></Note>
      </>}>
        <Facts items={[
          { k: "Call us", v: <><a className="p-call" href={v.phone.href}>{v.phone.text}</a> Kavya Bothra, Chief Operating Officer, answers you himself.</> },
          ...(v.address ? [{ k: "Where we are", v: <>{v.address}. <a className="p-keep" target="_blank" rel="noopener" href={map!}>Open the map</a></> }] : []),
          { k: "Who leads it", v: "Dr. Sarthak Dave, MBBS, MD (Psychiatry), a practising psychiatrist in Ahmedabad." },
          { k: "Under 18", v: "You must agree before your child joins. Students are 16 or over." },
        ]} />
      </Part>

      <Part id="safe" title="How your child is kept safe">
        <Ticks
          items={[
            "In person, always in a group, with a psychiatrist in the room. No student is ever alone with a patient.",
            "In person, a psychiatrist supervises. A psychologist registered with RCI supervises too. The course itself is not RCI recognised.",
            `Your child ${CALL_KAVYA}`,
            "In person, every patient agrees before students join.",
            "What a patient says stays private. Students may never share a name or a detail that shows who it is.",
            "Most of our students are women.",
          ]}
        />
      </Part>

            <Photo id="600" className="p-wide" sizes="(max-width:699px) 83vw, 100vw" caption="Students in class." />

      <Part title="What does it cost?">
        <p>The fee depends on the college, the hours, and in person or online. We tell you the exact fee, with GST, before you decide.</p>
        <a className="p-go" href="/fees">Fees and dates</a>
      </Part>

      <Part title="What does my child get?">
        <Facts items={[
          { k: "In person", v: "Practice with real patients, corrected case papers and treatment plans." },
          { k: "Online", v: "Live discussions and assignments. No patients." },
          { k: "A certificate", v: "Signed by Dr. Sarthak Dave, for students who attend, finish the work and pass. Everybody can try the last test again, free." },
          { k: "A letter for the college", v: "With the dates, the hours and what your child did. So far, our students' colleges have accepted it. Every college has its own rules, so please ask before you pay." },
        ]} />
        <p>{NOT_RCI}</p>
        <a className="p-go" href="/certificate">Certificate</a>
      </Part>

      <Part title="From another city?">
        <p>We give you addresses and tips for a room. Or your child joins online, from home.</p>
      </Part>

      <Part id="talk" title="Talk to us">
        <p className="p-big"><a href={v.phone.href}>{v.phone.text}</a></p>
        <div className="p-letterActs">
          <a className="btn btn-line" data-chat="" href={withText(v.whatsapp, messageOf("/parents", v))} target="_blank" rel="noopener">Write as a parent</a>
          <a className="btn btn-line" href="/waitlist">Ask for a call</a>
        </div>
        <a className="p-go" href={`https://wa.me/?text=${encodeURIComponent(SHARE)}`} target="_blank" rel="noopener noreferrer">Are you the student? Send this page home</a>
      </Part>
    </Frame>
  );
}
