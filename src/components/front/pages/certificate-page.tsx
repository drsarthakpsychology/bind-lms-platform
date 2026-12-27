import { ASSESSMENT } from "@/components/home/content";
import { CollegeMessage } from "./college-message";
import { Frame, type V } from "./frame";
import { capital, Drawing, GO, Head, Part, points, Steps, Ticks } from "./parts";

const NOT_RCI = "This is skills training by a private provider. It is not an RCI recognised qualification, a degree or a licence to practise.";
const ACCEPTED = "So far, our students' colleges have accepted our internship letter. Every college has its own rules, so ask yours before you pay.";

export function CertificatePage({ v }: V) {
  return (
    <Frame v={v} path="/certificate">
      <Head scene="certificate"
        small="Certificate and letter"
        title="Something to show your college"
        lead="You can earn two papers: a certificate signed by a psychiatrist, and an internship letter. They are not the same."
      />

      <Part title="What does each one say?" tone="tint">
        <div className="p-papers">
          <article className="p-sheet">
            <h3>Certificate</h3>
            <dl className="p-rows">
              <div><dt>What it says</dt><dd>You completed the training. In person, it lists the skills you showed: interviewing, mental status examination, assessment, documentation and therapy techniques. Online, it is the same certificate and says that you joined online.</dd></div>
              <div><dt>Signed by</dt><dd>Dr. Sarthak Dave, MBBS, MD (Psychiatry)</dd></div>
              <div><dt>You get it for</dt><dd>Attending, finishing your work and passing the final assessment</dd></div>
              <div><dt>How it comes</dt><dd>With its own number, usually within thirty days after the results. In person on paper, online as a PDF by email</dd></div>
            </dl>
          </article>
          <article className="p-sheet">
            <h3>Internship letter</h3>
            <dl className="p-rows">
              <div><dt>What it is for</dt><dd>Your college</dd></div>
              <div><dt>You get it for</dt><dd>Your conduct through the whole programme. It is not automatic.</dd></div>
              <div><dt>What it says</dt><dd>Your name, your dates, your hours and what you did. Tell us what your college needs, and we try to add it.</dd></div>
              <div><dt>Online</dt><dd>The same letter. It says that you joined online.</dd></div>
            </dl>
          </article>
        </div>
      </Part>

      <Part title="Will my college accept it?" tone="blue">
        <p className="p-say">{ACCEPTED}</p>
        <p>An IGNOU study centre has accepted our letter. Ask yours too.</p>
        <p>{NOT_RCI} A psychologist registered with RCI supervises our students.</p>
      </Part>

      <Part id="ask-your-college" title="Ask your college with this message">
        <CollegeMessage />
      </Part>

      <Part title="How do I earn the certificate?" tone="white">
        <div className="p-session">
        <Steps
          items={[
            { title: "Attend", text: "At least half of the live sessions. Watch the recording of every session you missed." },
            { title: "Do the work", text: "Hand in every assignment on time: weekly tasks, case logs and timed write-ups." },
            { title: "Pass", text: "A written final exam and your portfolio. The exam is the same online and in person." },
            { title: "Finish well", text: "Pay the whole fee and follow the code of conduct." },
          ]}
        />
        <Drawing src="desk" alt="Drawing: a student is handed her certificate and smiles." />
        </div>
        <p>If you do not pass, you get feedback and extra practice. Everybody can try again, and it is free.</p>
        <a className="p-go" href={GO.certificate}>
          Read the certificate policy
        </a>
      </Part>

      <Part title="How do you see that I get better?">
        <dl className="p-answers">
          {ASSESSMENT.map((x) => <div key={x.title}><dt>{x.title}</dt><dd>{capital(points(x.text).join(", "))}{/\.$/.test(x.text) ? "" : "."}</dd></div>)}
        </dl>
      </Part>

      <Part title="How many hours can I do?" tone="tint">
        <p className="p-big">90 to 400 hours and more</p>
        <Ticks items={["180 hours take about 3 months.", "Online, you can reach 90 hours in three months.", "Ask your college how many you need. You can add more later."]} />
      </Part>
    </Frame>
  );
}
