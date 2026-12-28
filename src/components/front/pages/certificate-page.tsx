import { CollegeMessage } from "./college-message";
import { Frame, type V } from "../frame";
import { Facts, GO, Head, More, Note, Part, Steps } from "../parts";
import { Photo } from "../photo";
import { RECORDINGS, SUPERVISED } from "../words";

/** The two papers side by side, line by line: what one of them does not have is said, not left empty. */
const PAPERS = [
  ["What it is for", "Your proof of the training.", "Your college."],
  ["What it says", "That you completed the training. In person, also your skills: interviewing, mental status examination, assessment, documentation, therapy techniques.", "Your name, your dates, your hours and what you did."],
  ["How you earn it", "You attend, finish your work and pass.", "With good conduct through the whole programme."],
  ["If you join online", "The same. It says that you joined online.", "The same. It says that you joined online."],
] as const;

/** The four lines of the old homepage (ASSESSMENT in home/content.ts), in easier words. */
const BETTER = [
  { k: "Every week", v: "Assignments with written feedback. In person, also your case logs." },
  { k: "Timed write-ups", v: "They come back with the teacher's reasons beside yours." },
  { k: "Final exam", v: "A written exam, the same online and in person, and your portfolio." },
  { k: "If you do not pass", v: "We show you what was missing. Everybody can try again, free." },
];

export function CertificatePage({ v }: V) {
  return (
    <Frame v={v} path="/certificate">
      <Head path="/certificate" photo="570" caption="Students in class." answer="Yes. So far, every college has."
        lead="You can earn two papers: a certificate and an internship letter."
      />

      <Part title="The two papers" note={<Note title="For your college">A message is ready to send. <a href="#ask-your-college">See the message</a></Note>}>
        <table className="p-table p-papers">
          <thead><tr><th scope="col"><span className="sr">What</span></th><th scope="col">Certificate</th><th scope="col">Internship letter</th></tr></thead>
          <tbody>{PAPERS.map(([what, one, two]) => <tr key={what}><th scope="row">{what}</th><td data-of="Certificate">{one}</td><td data-of="Internship letter">{two}</td></tr>)}</tbody>
        </table>
        <p>Dr. Sarthak Dave, MBBS, MD (Psychiatry), signs the certificate. It comes usually within thirty days after the results: in person on paper, online as a PDF.</p>
      </Part>

      <Part id="college-asks" title="What your college will ask">
        <Facts items={[
          { k: "How many hours?", v: "30 to 400 and more. You choose." },
          { k: "Who supervises, in person?", v: SUPERVISED },
          { k: "Does IGNOU accept it?", v: "One IGNOU study centre has accepted our letter." },
          { k: "Special words in the letter?", v: "Tell us what your college needs. We try to add it." },
          { k: "Can they check it?", v: "Yes. Every certificate has its own number." },
        ]} />
      </Part>

      <Part id="ask-your-college" title="Send your college this message">
        <CollegeMessage />
      </Part>

      <Photo id="564" className="p-wide" sizes="(max-width:699px) 83vw, 100vw" caption="A class listens." />

      <Part title="How do I earn the certificate?">
        <Steps
          items={[
            { title: "Attend", text: `At least half of the live sessions. Watch the others as recordings. They stay ${RECORDINGS}.` },
            { title: "Do the work", text: "Hand in every assignment on time." },
            { title: "Pass", text: "A written final exam and your portfolio." },
            { title: "Finish well", text: "Pay the whole fee and follow the code of conduct." },
          ]}
        />
        <a className="p-go" href={GO.certificate}>Read the certificate policy</a>
      </Part>

      <Part title="How do you see that I get better?">
        <Facts items={BETTER} />
      </Part>

      <More v={v} ids={["fail", "wrong-name", "letter-change", "valid", "more-hours"]} />
    </Frame>
  );
}
