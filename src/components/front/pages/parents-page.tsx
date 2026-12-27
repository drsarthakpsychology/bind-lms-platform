import { CANONICAL_ORIGIN } from "@/lib/seo/canonical-host";
import { withText } from "../../../../public/front/fee.js";
import { Frame, type V } from "./frame";
import { CALL_KAVYA } from "../words";
import { Drawing, Head, Part, Ticks } from "./parts";

export const PARENT_QUESTIONS = [
  { q: "Is it safe?", a: `Students are always in a group. No student is ever alone with a patient. A student ${CALL_KAVYA}` },
  { q: "Who leads it?", a: "Dr. Sarthak Dave, MBBS, MD (Psychiatry), a practising psychiatrist in Ahmedabad." },
] as const;

const SHARE = `This is the psychology internship I want to join. This page is for parents: ${CANONICAL_ORIGIN}/parents`;

export function ParentsPage({ v }: V) {
  return (
    <Frame v={v} path="/parents" close={false}>
      <Head
        small="For parents"
        title="What your child wants to join"
        lead="A psychology internship in Ahmedabad and online. In person, students talk to patients in a small group, and a psychiatrist corrects their work. Online, they join live discussions at the weekend."
      />

      <Part title="Is it safe?" tone="white">
        <Ticks
          items={[
            "Students are always in a group. No student is ever alone with a patient.",
            `Your child ${CALL_KAVYA}`,
            "Every patient agrees before students join.",
            "What a patient says stays private. Students may never share a name or a detail.",
            "Most of our students are women.",
            "Students are 16 or over. If your child is under 18, you must agree first.",
          ]}
        />
        {v.address ? <p><b>Where we are:</b> {v.address}. You can call us at <a href={v.phone.href}>{v.phone.text}</a>.</p> : null}
        <a className="p-go" href={`https://wa.me/?text=${encodeURIComponent(SHARE)}`} target="_blank" rel="noopener noreferrer">
          Are you the student? Send this page on WhatsApp
        </a>
      </Part>

      <Part title="Who leads it?" tone="tint">
        <p className="p-say">Dr. Sarthak Dave, MBBS, MD (Psychiatry), a practising psychiatrist in Ahmedabad.</p>
        <p>He leads the teaching and supervises the patient sessions. More psychiatrists and specialists teach with him.</p>
        <Drawing src="discussion" alt="Drawing: a psychiatrist corrects the plan of two students." />
        <a className="p-go" href="/doctors">Meet the doctors</a>
      </Part>

      <Part title="What does it cost?">
        <p>The fee depends on the college, the hours, and in person or online. We tell you the exact fee, including GST, before you decide. Paying in parts works only through your bank, if it offers it.</p>
        <p><b>Fees are not refundable once paid.</b> If we cancel the batch before it starts and offer no other, you get your full fee back.</p>
        <a className="p-go" href="/fees">Fees and dates</a>
      </Part>

      <Part title="What does my child get?" tone="white">
        <Ticks
          items={[
            "In person: practice with real patients, corrected case papers and treatment plans. Online: live discussions and assignments.",
            "A certificate signed by Dr. Sarthak Dave, for students who attend, finish the work and pass. Everybody can try the last test again.",
            "An internship letter for the college, based on the student's conduct. It says the name, the dates, the hours and what your child did. Online students get the same, and it says online. So far, our students' colleges have accepted it. Every college has its own rules, so please ask before you pay.",
          ]}
        />
        <p>This is skills training by a private provider. It is not an RCI recognised qualification, a degree or a licence to practise.</p>
        <a className="p-go" href="/certificate">Certificate and letter</a>
      </Part>

      <Part title="Talk to us" tone="blue">
        <p>Kavya Bothra answers your questions himself.</p>
        <p className="p-big"><a className="p-phone" href={v.phone.href}>{v.phone.text}</a></p>
        <div className="p-letterActs">
          <a className="btn btn-lime" href={withText(v.whatsapp, "Hi VIBHA, I am a parent. My question is ")} target="_blank" rel="noopener noreferrer">
            Ask as a parent on WhatsApp
          </a>
        </div>
        {v.address ? <address>{v.address}</address> : null}
      </Part>
    </Frame>
  );
}
