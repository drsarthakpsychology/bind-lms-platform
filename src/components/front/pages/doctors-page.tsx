import { FACULTY, FACULTY_LEAD, LEADERSHIP } from "@/components/home/content";
import { Frame, type V } from "./frame";
import { Head, Part } from "./parts";

/** Everyone who teaches, all the same size. A photo replaces the letters for all of them together, never for some. */
export const TEACHERS = [
  { initials: FACULTY_LEAD.initials, name: "Dr. Sarthak Dave", role: "MBBS, MD (Psychiatry). Leads the teaching" },
  ...FACULTY.map((x) => ({
    initials: x.initials,
    name: x.name,
    role: x.role === "Mindfulness" ? "Mindfulness teacher" : x.role.replace(" & ", " and ").replace("Child P", "Child p").replace("and H", "and h"),
  })),
] as const;

export function DoctorsPage({ v, photos }: V & { photos: Record<string, string> }) {
  // Photos replace the letters all together, never one by one.
  const all = TEACHERS.every((t) => photos[t.name]);
  return (
    <Frame v={v} path="/doctors">
      <Head
        small="Who teaches"
        title="The people who correct you"
        lead="Dr. Sarthak Dave, MD Psychiatry, leads the teaching and supervises the patient sessions. Psychiatrists, a child psychiatrist and other specialists teach with him."
        picture={{ src: "doctors", alt: "Drawing: five invented doctors at a table, reading case papers." }}
      />
      <section className="p-part p-white" aria-label="Who teaches">
        <div className="p-one">
          <ul className="p-faces">
            {TEACHERS.map((t) => (
              <li key={t.name} className="p-face">
                {all ? (
                  // eslint-disable-next-line @next/next/no-img-element -- plain HTML page, without the picture service
                  <img src={photos[t.name]} alt="" width={400} height={400} loading="lazy" decoding="async" />
                ) : (
                  <span aria-hidden>{t.initials}</span>
                )}
                <div>
                  <h2 className="p-name">{t.name}</h2>
                  <p>{t.role}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Part title="Whose patients do you discuss?" tone="tint">
        <p className="p-say">Every case discussion is led by the doctor who saw the patient.</p>
        <a className="p-go" href="/psychology-internship">
          See how the clinic works
        </a>
      </Part>
      <Part title="Who runs VIBHA?">
        <dl className="p-answers">
          <div><dt>Dr. Sarthak Dave</dt><dd>Co-founder and lead faculty. Practising psychiatrist, Ahmedabad.</dd></div>
          <div><dt>{LEADERSHIP[0].name}</dt><dd>Co-founder, CEO and CFO</dd></div>
          <div><dt>{LEADERSHIP[1].name}</dt><dd>Chief Operating Officer. He answers your questions about joining, fees and permission from your college.</dd></div>
        </dl>
      </Part>
    </Frame>
  );
}
