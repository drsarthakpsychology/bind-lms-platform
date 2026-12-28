import { LEGAL } from "@/lib/legal-constants";
import { withText } from "../../../../public/front/fee.js";
import { Frame, type V } from "../frame";
import { messageOf } from "../menu";
import { Facts, Head, Note, Part, Steps, Ticks } from "../parts";
import { Photo } from "../photo";
import { NOT_RCI, SUPERVISED } from "../words";

/** /colleges: a page to send to a college. Its WhatsApp message asks for the college, the number of students and the hours (../menu.ts). */
export function CollegesPage({ v }: V) {
  const text = messageOf("/colleges", v);
  return (
    <Frame v={v} path="/colleges">
      <Head path="/colleges" photo="358" caption="A full class." answer="Yes, one student or a whole group, in person or online."
        lead="A psychology internship: supervised work with patients, in person in Ahmedabad, or live discussions online."
      />

      <Part id="facts" title="What a college asks" note={<>
        <Note title="What it is not">{NOT_RCI}</Note>
        <Note title="Patients are in person only">Online, your students join the discussions.</Note>
      </>}>
        <Facts items={[
          { k: "Supervision, in person", v: SUPERVISED },
          { k: "Groups", v: "In person, five students in a group. No student is ever alone with a patient." },
          { k: "Hours", v: "90 to 400 and more for each student. In person, 180 hours take about 3 months. Online, your students can reach 90 hours in 3 months. You tell us how many you need." },
          { k: "The letter", v: "Name, dates, hours and what the student did. It depends on the student's conduct. Tell us what your college needs in it, and we try to add it." },
          { k: "The certificate", v: "Signed by Dr. Sarthak Dave, MD Psychiatry, for students who attend, finish the work and pass. It has its own number, and we can confirm it." },
          { k: "The syllabus", v: <>18 modules, to read and to check. <a href="/syllabus">Syllabus</a></> },
          { k: "Under 18", v: "Students must be 16 or over. Under 18, a parent or guardian must agree." },
        ]} />
      </Part>

      <Part title="Your students get">
        <div className="p-halves">
          <div className="p-half">
            <h3>In person, in Ahmedabad</h3>
            <Ticks items={["Direct patient interaction, supervised", "Case sheets corrected by a psychiatrist", "The psychiatric interview and the mental status examination (MSE), in depth", "The weekend discussions, live"]} />
          </div>
          <div className="p-half">
            <h3>Online</h3>
            <Ticks items={["Weekend live discussions with psychiatrists", "Assignments with written feedback", "Our app, with invented patients to practise with"]} />
          </div>
        </div>
      </Part>

      <Photo id="668" className="p-wide" sizes="(max-width:699px) 83vw, 100vw" caption="A full class looks at a slide." />

      <Part id="send" title="How to send a group">
        <Steps items={[
          { title: "Write to us", text: "Your college, the number of students, and the hours for each." },
          { title: "Get the fee for your college", text: "It is set for each college, by the number of students. Groups get a discount." },
          { title: "Choose how they join", text: "In person or online, with a batch or on their own." },
        ]} />
        <div className="p-letter">
          <p className="p-letterText">{text.trim()}</p>
          <div className="p-letterActs">
            <a className="btn btn-line" data-chat="" target="_blank" rel="noopener" href={withText(v.whatsapp, text)}>Write this on WhatsApp</a>
            <a className="btn btn-line" href={`mailto:${LEGAL.contactEmail}?subject=${encodeURIComponent("Psychology internship for our students")}&body=${encodeURIComponent(text)}`}>Send it by email</a>
          </div>
        </div>
      </Part>

      <Part id="contact" title="Who answers you">
        <Facts items={[
          { k: "For permission and questions", v: <>Kavya Bothra, Chief Operating Officer<br /><a className="p-call" href={v.phone.href}>{v.phone.text}</a></> },
          ...(v.address ? [{ k: "Where", v: v.address }] : []),
          { k: "Paying", v: "By UPI, bank transfer, card or cash. A student can pay in parts through the bank (EMI), if the bank offers it." },
          { k: "At your college", v: `We also give 4-hour workshops at colleges.${v.workshops ? ` More than ${v.workshops.toLocaleString("en-IN")} students have come.` : ""} Ask Kavya.` },
        ]} />
      </Part>
    </Frame>
  );
}
