import { CollegeMessage } from "./college-message";
import { Frame, type V } from "./frame";
import { GO, Head, Part, Steps, Ticks } from "./parts";

const NOT_RCI = "This is skills training by a private provider. It is not an RCI recognised qualification, a degree or a licence to practise.";
const ACCEPTED = "So far, our students' colleges have accepted our internship letter. Every college has its own rules, so ask yours before you pay.";

export const CERTIFICATE_QUESTIONS = [
  { q: "Will my college accept the internship?", a: ACCEPTED },
  { q: "Do online students get the same certificate and letter?", a: "Yes, the same. They say that you joined online. So far, colleges have accepted the online letter too." },
  { q: "What if I fail the last test?", a: "You get feedback and extra practice. Everybody can try again." },
  { q: "Is it an RCI recognised qualification?", a: `No. ${NOT_RCI}` },
  { q: "How many internship hours can I do?", a: "90 to 400 hours and more. The weekend discussions count. Ask your college how many you need." },
] as const;

export function CertificatePage({ v }: V) {
  return (
    <Frame v={v} path="/certificate">
      <Head
        small="Certificate and letter"
        title="Something to show your college"
        lead="You can earn two papers: a certificate signed by a psychiatrist, and an internship letter. They are not the same."
        picture={{ src: "desk", alt: "Drawing: a student is handed her certificate and smiles." }}
      />

      <Part title="What does each one say?" tone="tint">
        <div className="p-papers">
          <article className="p-sheet">
            <h3>Certificate</h3>
            <dl className="p-rows">
              <div><dt>What it says</dt><dd>You completed the training. In person, it lists the skills you showed: interviewing, mental status examination, assessment, documentation and therapy techniques. Online, it lists the discussions attended and the assignments done.</dd></div>
              <div><dt>Signed by</dt><dd>Dr. Sarthak Dave, MBBS, MD (Psychiatry)</dd></div>
              <div><dt>You get it for</dt><dd>Attending, finishing your work and passing the final assessment</dd></div>
              <div><dt>How it comes</dt><dd>By email, with its own number, usually within thirty days after the results</dd></div>
            </dl>
          </article>
          <article className="p-sheet">
            <h3>Internship letter</h3>
            <dl className="p-rows">
              <div><dt>What it is for</dt><dd>Your college</dd></div>
              <div><dt>You get it for</dt><dd>Your conduct through the whole programme. It is not automatic.</dd></div>
              <div><dt>What it says</dt><dd>Your name, your dates, your hours and what you did. Tell us what your college needs: we can change it during the internship.</dd></div>
              <div><dt>Online</dt><dd>The same letter. It says that you joined online.</dd></div>
            </dl>
          </article>
        </div>
      </Part>

      <Part title="Will my college accept it?" tone="blue">
        <p className="p-say">{ACCEPTED}</p>
        <p>{NOT_RCI}</p>
      </Part>

      <Part id="ask-your-college" title="Ask your college with this message">
        <CollegeMessage />
      </Part>

      <Part title="How do I earn the certificate?" tone="white">
        <Steps
          items={[
            { title: "Attend", text: "At least half of the live sessions. Watch the recording of every session you missed." },
            { title: "Do the work", text: "Hand in every assignment on time: weekly tasks, case logs and timed write-ups." },
            { title: "Pass", text: "A written final exam and your portfolio. The exam is the same online and in person." },
            { title: "Finish well", text: "Pay the whole fee and follow the code of conduct." },
          ]}
        />
        <p>Paying alone is not enough. If you do not pass, you get feedback and extra practice. Everybody can try again.</p>
        <a className="p-go" href={GO.certificate}>
          Read the certificate policy
        </a>
      </Part>

      <Part title="How many hours can I do?" tone="tint">
        <p className="p-big">90 to 400 hours and more</p>
        <Ticks items={["Ask your college how many you need, then tell us.", "The weekend discussions count towards your hours.", "How many cases you see in person depends on your hours."]} />
      </Part>
    </Frame>
  );
}
