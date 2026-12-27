import { Frame, WhatsApp, type V } from "./frame";
import { Head, Part, Steps, Ticks } from "./parts";

/** One discussion, step by step. Also on the page "How the clinic works". */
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
      <Head
        small="Psychology internship online"
        title="Join from home, live"
        lead="Every weekend a psychiatrist takes one patient or one disorder in depth, and you ask as many questions as you want. Led by Dr. Sarthak Dave, MD Psychiatry."
        picture={{ src: "online", alt: "Drawing: a student at home with headphones joins the discussion on her laptop." }}
      >
        {v.start ? <p className="p-facts"><span>{v.start}</span></p> : null}
        <div className="p-acts"><WhatsApp v={v} /></div>
      </Head>

      <Part title="What do I get online?" tone="white">
        <div className="p-halves">
          <div className="p-half">
            <h3>You get</h3>
            <Ticks items={["Live discussions with psychiatrists, every weekend", "Assignments, with written feedback", "Our app: 80 invented patients to practise with, and the recordings for 3 months", "The hours: the discussions count towards your internship", "The same certificate and letter, when you earn them"]} />
          </div>
          <div className="p-half">
            <h3>You do not get</h3>
            <p>You do not meet patients online. That is only in person, in Ahmedabad.</p>
            <p>Want to visit us? Ask, and we try to make it possible.</p>
          </div>
        </div>
      </Part>

      <Part title="How does one discussion go?" tone="tint">
        <Steps items={DISCUSSION} />
        <p>Saturday and Sunday, from 8 am onwards. You missed one? Watch the recording in the app. For the certificate, attend at least half of them live.</p>
      </Part>

      <Part title="Will my college accept it?" tone="blue">
        <p className="p-say">So far, colleges have accepted our online letter too.</p>
        <p>The certificate and the letter say that you joined online. Every college has its own rules, so ask yours before you pay. It is skills training by a private provider, not an RCI recognised qualification, a degree or a licence to practise.</p>
        <a className="p-go" href="/certificate#ask-your-college">Send your college our message</a>
      </Part>
    </Frame>
  );
}
