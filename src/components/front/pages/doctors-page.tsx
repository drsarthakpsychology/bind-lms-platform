import { FACULTY } from "@/components/home/content";
import { Frame, type V } from "../frame";
import { Kavya } from "../kavya";
import { Photo } from "../photo";
import { shows, type PhotoId } from "../photos";
import { Facts, Head, More, Part } from "../parts";
import { SUPERVISED } from "../words";

/** Who has a picture. All of these are cut alike: 4 to 5, the head of the same size. More: add a line here and the file to photos.ts. */
const FACES: Record<string, PhotoId> = { "Dr. Sarthak Dave": "teacher-1", "Dr. Aakriti Jha": "teacher-2", "Dr. Minoli Doshi": "teacher-3" };

/** Everyone who teaches. Those with a picture stand first, the others follow as names. */
export const TEACHERS = [
  { name: "Dr. Sarthak Dave", role: "MBBS, MD (Psychiatry). Leads the teaching" },
  ...FACULTY.map((x) => ({
    name: x.name,
    role: x.role === "Mindfulness" ? "Mindfulness teacher" : x.role.replace(" & ", " and ").replace("Child P", "Child p").replace("and H", "and h"),
  })),
];

export function DoctorsPage({ v }: V) {
  // Whose picture was taken out stands among the names.
  const seen = TEACHERS.filter((t) => FACES[t.name] && shows(FACES[t.name]!));
  const named = TEACHERS.filter((t) => !seen.includes(t));
  return (
    <Frame v={v} path="/doctors">
      <Head path="/doctors" photo="407" caption="Dr. Sarthak Dave in class." answer="In person, a psychiatrist corrects your case papers and tells you why."
        lead="Online, your assignments come back with written feedback."
      />

      <Part id="names" title="Who teaches" wide>
        {seen.length ? <ul className="p-faces">
          {seen.map((t) => (
            <li key={t.name}><Photo id={FACES[t.name]!} sizes="(min-width:1000px) 20vw, (min-width:700px) 33vw, 144px" alt={t.name} /><div><h3>{t.name}</h3><p>{t.role}</p></div></li>
          ))}
        </ul> : null}
        <ul className="p-names">
          {named.map((t) => <li key={t.name}><h3>{t.name}</h3><p>{t.role}</p></li>)}
        </ul>
      </Part>

      <Part title="Who is with you">
        <Facts items={[
          { k: "With patients, in person", v: SUPERVISED },
          { k: "In a case discussion", v: "The doctor who saw the patient leads it, every time." },
        ]} />
        <Kavya v={v} text="He answers your questions about joining, fees and permission from your college." />
        <a className="p-go" href="/psychology-internship">See how a day with a patient works</a>
      </Part>

      <More v={v} title="More about the teaching" ids={["assessed", "disorders", "therapies", "tests", "children"]} />
    </Frame>
  );
}
