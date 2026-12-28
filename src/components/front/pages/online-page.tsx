import { RECORDINGS } from "../words";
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
      <Head path="/online" photo="511" caption="A laptop records the teacher in class." answer="Yes, live every weekend."
        lead="Learn with psychiatrists, from anywhere. Patients are in person."
      />

      <Part title="What you get from home" note={<>
        <Note title="Patients">Patient sessions are in person, in Ahmedabad. Online, you join the discussions.</Note>
        <Note title="Want both?">You can change to in person later, if a seat is free.</Note>
      </>}>
        <Ticks items={["Live discussions with psychiatrists, every weekend", "Assignments, with written feedback", "Our app, with a new case every day", `The recordings, ${RECORDINGS}`, "Internship hours: 90 are possible in 3 months", "The same certificate and letter, when you earn them"]} />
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
          { k: "You missed one?", v: `Watch the recording in the app. It stays ${RECORDINGS}. For the certificate, join at least half of them live.` },
          { k: "Fee", v: <a className="p-keep" href="/fees">Get your exact fee</a> },
        ]} />
      </Part>

      <Part title="Will my college accept it?">
        <p className="p-say">Yes. So far, every college has.</p>
        <p>The certificate and the letter say that you joined online.</p>
        <a className="p-go" href="/certificate#ask-your-college">Send your college our message</a>
      </Part>

      <More v={v} ids={["online-how", "online-hours", "online-week", "visit", "change"]} />
    </Frame>
  );
}
