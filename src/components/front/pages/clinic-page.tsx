import { CASE_SHEET, COLLEGE_VS, JOURNEY, JOURNEY_FOOT, WHO_FOR } from "@/components/home/content";
import { CasePaper, casePaperShown, TryOne } from "../case-paper";
import { Frame, type V } from "../frame";
import { capital, Facts, Fold, Head, More, Note, Part, points, Steps } from "../parts";
import { Photo } from "../photo";
import { firstOf } from "../photos";

const CASE = JOURNEY.steps.map((x) => ({ title: x.title, text: points(x.text).join(", ").replace(" + ", " and ") }));

/** /psychology-internship, "Patients": how a day with a patient works. */
export function ClinicPage({ v }: V) {
  return (
    <Frame v={v} path="/psychology-internship">
      {/* The same class as behind the door of the homepage, seconds later and one step nearer: the door opens into it. */}
      <Head path="/psychology-internship" photo={firstOf("351", "350", "349")} caption="A class in our ward." answer="No. In person, you interview the patient yourself."
        lead="A psychology internship with real patients, in Ahmedabad. A psychiatrist corrects your work in person and tells you why. Led by Dr. Sarthak Dave, MD Psychiatry."
      />

      <Part title="One session" note={<>
        <Note title="Never alone">You are always in a group. No student is ever alone with a patient.</Note>
        <Note title="They agree first">Every patient agrees before students join. What they say stays private.</Note>
        <Note title="In person only">You do not meet patients online. There you join the discussions.</Note>
      </>}>
        <Steps items={[
          { title: "You arrive at the clinic", text: "You belong to a group of five." },
          { title: "Two of you take the patient", text: "Full history, mental status examination, assessment." },
          { title: "Three more join the discussion", text: "All five agree on a treatment plan." },
          { title: "The psychiatrist corrects it", text: "You see what to change, and why." },
          { title: "You write the case sheet", text: "Then you add the case to your log." },
          { title: "You swap", text: "The next two take the next patient. Everyone gets equal turns." },
        ]} />
      </Part>

      {casePaperShown() ? (
        <Part id="case-paper" title="What you write, and what comes back">
          <TryOne />
          <CasePaper />
          <p>First write what the patient says and what you see. A name for it comes later, in person, with the psychiatrist.</p>
        </Part>
      ) : null}

      <Photo id="489" className="p-wide" sizes="100vw" caption="In class: a student presents, a teacher listens." />

      <Part id="week" title="Days and practical things">
        <Facts items={[
          { k: "Patients, in person", v: v.when },
          { k: "Discussions, for everyone", v: "Two every weekend: Saturday and Sunday, from 8 am onwards." },
          { k: "Start", v: v.start ?? "Ask us for the next start." },
          { k: "Hours", v: "90 to 400 and more. You choose. The discussions count too." },
          { k: "Who supervises", v: "Dr. Sarthak Dave, MD Psychiatry, and the psychiatrists who teach with him." },
          { k: "Your batch", v: "30 to 60 students. In person, you work in a group of five." },
          { k: "Language", v: "Patients speak English, Hindi or Gujarati. If you speak no Gujarati, your group helps you." },
          { k: "You bring", v: "A white coat." },
          ...(v.address ? [{ k: "Where", v: v.address }] : []),
        ]} />
      </Part>

      <Part id="one-case" title="One case, from start to finish">
        <p className="p-say">{JOURNEY.patient}</p>
        <p className="soft">An invented patient with depression.</p>
        <Steps items={CASE.slice(0, 4)} />
        <div>
          <Fold title="Then the plan, the therapy and the follow-up" hint="Steps 5 to 9"><Steps from={5} items={CASE.slice(4)} /></Fold>
          <Fold title="See the finished case sheet" hint="An example">
            <Facts items={CASE_SHEET.rows.map((r) => ({ k: points(r.k).join(" and "), v: capital(points(r.v).join(". ").replace(/\. ([a-z])/g, (_, c: string) => `. ${c.toUpperCase()}`)) }))} />
          </Fold>
        </div>
        <p>{JOURNEY_FOOT} <a href="/syllabus">Syllabus</a></p>
      </Part>

      <Part id="different" title="How is it different from college?">
        <p>Your degree gives you the theory. In person, you take every topic to the patient.</p>
        <table className="p-table p-versus">
          <thead><tr><th scope="col">In most college courses</th><th scope="col">In person, at VIBHA</th></tr></thead>
          <tbody>{COLLEGE_VS.map((x) => <tr key={x.college}><td>{x.college}</td><td><b>{x.vibha}</b></td></tr>)}</tbody>
        </table>
      </Part>

      <Part title="Who is it for?">
        <Facts items={WHO_FOR.map((w) => ({ k: w.title, v: w.text }))} />
        <p>No degree needed, no upper age limit. You must be 16 or over. Under 18, a parent or guardian agrees.</p>
      </Part>

      <More v={v} title="What students ask" ids={["first-words", "scared", "cases", "whose", "wants-to-die", "prescribe", "why-medicines", "not-sent", "only-internship", "room", "keep"]} />
    </Frame>
  );
}
