import { NOT_RCI, RECORDINGS } from "../words";
import { Frame, type V } from "../frame";
import { Facts, Head, More, Note, Part, Steps, Ticks } from "../parts";
import { Photo } from "../photo";

/** One discussion, step by step. */
export const DISCUSSION = [
  { title: "You join the psychiatrist, live", text: "Every Saturday and Sunday." },
  { title: "One patient or one disorder, in depth", text: "The psychiatrist asks: “What would you do?”" },
  { title: "You hear the psychiatrist's answer", text: "From years of practice." },
  { title: "You ask", text: "As many questions as you want." },
  { title: "You get your assignment", text: "One for the week." },
] as const;

export function OnlinePage({ v }: V) {
  return (
    <Frame v={v} path="/online">
      <Head path="/online" photo="511" caption="A laptop records the teacher in class." answer="Yes. Live discussions with psychiatrists, every weekend."
        lead="Every weekend a psychiatrist takes one patient or one disorder in depth, and you ask as many questions as you want. Led by Dr. Sarthak Dave, MD Psychiatry."
      />

      <Part title="What you get from home" note={<>
        <Note title="No patients online">You do not meet patients online. That is only in person, in Ahmedabad.</Note>
        <Note title="Want both?">Ask to visit us, or to change to in person later. It works if a seat is free.</Note>
      </>}>
        <Ticks items={["Live discussions with psychiatrists, every weekend", "Assignments, with written feedback", "Our app, with 80 invented patients to practise with", `The recordings, ${RECORDINGS}`, "Internship hours: 90 are possible in 3 months", "The same certificate and letter, when you earn them"]} />
      </Part>

      <Part title="One discussion">
        <Steps items={DISCUSSION} />
      </Part>

            <Photo id="97" className="p-wide" sizes="(max-width:699px) 83vw, 100vw" caption="Dr. Aakriti Jha explains, in class." />

      <Part id="when" title="When and how">
        <Facts items={[
          { k: "When", v: "Saturday and Sunday, from 8 am onwards." },
          { k: "Start", v: v.start ?? "Ask us for the next start." },
          { k: "Outside India", v: "You can join online from any country." },
          { k: "Language", v: "English and Hindi, mixed." },
          { k: "You missed one?", v: `Watch the recording in the app. It stays ${RECORDINGS}. For the certificate, attend at least half of them live.` },
          { k: "Fee", v: <>It depends on your college and your hours. <a className="p-keep" href="/fees">Get your exact fee</a></> },
        ]} />
      </Part>

      <Part title="Will my college accept it?">
        <p className="p-say">So far, our students’ colleges have accepted our online letter too.</p>
        <p>The certificate and the letter say that you joined online. Every college has its own rules, so ask yours before you pay. {NOT_RCI}</p>
        <a className="p-go" href="/certificate#ask-your-college">Send your college our message</a>
      </Part>

      <More v={v} ids={["online-how", "online-hours", "online-week", "visit", "change"]} />
    </Frame>
  );
}
