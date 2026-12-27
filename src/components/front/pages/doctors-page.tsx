import { FACULTY } from "@/components/home/content";
import { Frame, type V } from "../frame";
import { Facts, Head, More, Part } from "../parts";
import { SUPERVISED } from "../words";

/** Everyone who teaches, all the same size. Names only: no picture stands beside a name until each of them has one. */
export const TEACHERS = [
  { name: "Dr. Sarthak Dave", role: "MBBS, MD (Psychiatry). Leads the teaching" },
  ...FACULTY.map((x) => ({
    name: x.name,
    role: x.role === "Mindfulness" ? "Mindfulness teacher" : x.role.replace(" & ", " and ").replace("Child P", "Child p").replace("and H", "and h"),
  })),
];

export function DoctorsPage({ v }: V) {
  return (
    <Frame v={v} path="/doctors">
      {/* A full room, not one teacher: a face beside this list would be read as one of the names. */}
      <Head path="/doctors" photo="396" caption="A full class." answer="In person, a psychiatrist corrects your case papers and tells you why."
        lead="Online, your assignments come back with written feedback."
      />

      <Part id="names" title="Who teaches" wide>
        <ul className="p-names">
          {TEACHERS.map((t) => <li key={t.name}><h3>{t.name}</h3><p>{t.role}</p></li>)}
        </ul>
      </Part>

      <Part title="Who is with you">
        <Facts items={[
          { k: "With patients, in person", v: SUPERVISED },
          { k: "In a case discussion", v: "The doctor who saw the patient leads it, every time." },
          { k: "Before you join", v: <>Kavya Bothra, Chief Operating Officer. He answers your questions about joining, fees and permission from your college: <a className="p-keep" href={v.phone.href}>{v.phone.text}</a></> },
        ]} />
        <a className="p-go" href="/psychology-internship">See how a day with a patient works</a>
      </Part>

      <More v={v} title="More about the teaching" ids={["assessed", "disorders", "therapies", "tests", "children"]} />
    </Frame>
  );
}
