import { CollegeMessage } from "./college-message";
import { Frame, type V } from "../frame";
import { Facts, GO, Head, More, Note, Part, Steps } from "../parts";
import { Photo } from "../photo";
import { NOT_RCI, RECORDINGS, SUPERVISED } from "../words";

/** The two papers side by side, line by line: what one of them does not have is said, not left empty. */
const PAPERS = [
  ["What it is for", "It is your proof of the training.", "It is for your college. So far, our students' colleges have accepted it."],
  ["What it says", "That you completed the training. In person, it also lists the skills you showed: interviewing, mental status examination, assessment, documentation and therapy techniques.", "Your name, your dates, your hours and what you did."],
  ["How you earn it", "You attend, finish your work and pass the final assessment.", "Your conduct through the whole programme. It is not automatic."],
  ["If you join online", "The same certificate. It says that you joined online.", "The same letter. It says that you joined online."],
] as const;

/** The four lines of the old homepage (ASSESSMENT in home/content.ts), in easier words. */
const BETTER = [
  { k: "Every week", v: "Assignments, your own portfolio, and written feedback. In person, also your case logs." },
  { k: "Timed write-ups", v: "You write up a case in a fixed time. It comes back with the teacher's reasons beside yours." },
  { k: "Final exam", v: "A written exam, the same online and in person, and your portfolio." },
  { k: "If you do not pass", v: "We show you what was missing, and you practise more. Everybody can try again, free." },
];

export function CertificatePage({ v }: V) {
  return (
    <Frame v={v} path="/certificate">
      <Head path="/certificate" photo="510" caption="A student in class." answer="So far, our students' colleges have. Ask yours before you pay."
        lead="You can earn two papers: a certificate and an internship letter. They are not the same."
      />

      <Part title="The two papers" note={<>
        <Note title="What they are not">{NOT_RCI}</Note>
        <Note title="Every college has its own rules">Ask yours before you pay. <a href="#ask-your-college">Our message helps you</a></Note>
      </>}>
        <table className="p-table p-papers">
          <thead><tr><th scope="col"><span className="sr">What</span></th><th scope="col">Certificate</th><th scope="col">Internship letter</th></tr></thead>
          <tbody>{PAPERS.map(([what, one, two]) => <tr key={what}><th scope="row">{what}</th><td data-of="Certificate">{one}</td><td data-of="Internship letter">{two}</td></tr>)}</tbody>
        </table>
        <p>Dr. Sarthak Dave, MBBS, MD (Psychiatry), signs the certificate. It has its own number and comes usually within thirty days after the results: in person on paper, online as a PDF by email.</p>
      </Part>

      <Part id="college-asks" title="What your college will ask">
        <Facts items={[
          { k: "How many hours?", v: "90 to 400 hours and more. In person, 180 hours take about 3 months. Online, you can reach 90 hours in 3 months. You can add more later." },
          { k: "Who supervises, in person?", v: SUPERVISED },
          { k: "Does IGNOU accept it?", v: "One IGNOU study centre has accepted our letter. Yours may say no, so ask before you pay." },
          { k: "Special words in the letter?", v: "Tell us what your college needs. We try to add it." },
          { k: "Can they check it?", v: "Yes. Every certificate has its own number, and we can confirm it." },
        ]} />
      </Part>

      <Part id="ask-your-college" title="Ask your college with this message">
        <CollegeMessage />
      </Part>

      <Photo id="564" className="p-wide" sizes="(max-width:699px) 83vw, 100vw" caption="Students in class." />

      <Part title="How do I earn the certificate?">
        <Steps
          items={[
            { title: "Attend", text: `At least half of the live sessions. Watch the recording of every session you missed, soon: the recordings stay ${RECORDINGS}.` },
            { title: "Do the work", text: "Hand in every assignment on time: weekly tasks, case logs and timed write-ups." },
            { title: "Pass", text: "A written final exam and your portfolio. The exam is the same online and in person." },
            { title: "Finish well", text: "Pay the whole fee and follow the code of conduct." },
          ]}
        />
        <a className="p-go" href={GO.certificate}>Read the certificate policy</a>
      </Part>

      <Part title="How do you see that I get better?">
        <Facts items={BETTER} />
      </Part>

      <More v={v} ids={["fail", "wrong-name", "letter-change", "practise-after", "more-hours"]} />
    </Frame>
  );
}
