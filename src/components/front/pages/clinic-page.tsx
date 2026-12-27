import { CASE_SHEET, COLLEGE_VS, COLLEGES, FAQ, JOURNEY, JOURNEY_FOOT, WHO_FOR } from "@/components/home/content";
import { Frame, WhatsApp, type V } from "./frame";
import { DISCUSSION } from "./online-page";
import { capital, Drawing, Fold, Head, Part, points, Steps, Ticks } from "./parts";

const WEEK = [
  ["Mon", 0], ["Tue", 0], ["Wed", 0], ["Thu", 0], ["Fri", 0], ["Sat", 1], ["Sun", 1],
] as const;

const CASE = JOURNEY.steps.map((x) => ({ title: x.title, text: points(x.text).join(", ").replace(" + ", " and ") }));

const answer = (part: string) => FAQ.find((x) => x.q.includes(part))!.a;

/** The numbers of the old homepage that are still true and not said elsewhere on this page. */
const NUMBERS = [
  { n: "5", t: "students in a group, 30 to 60 in a batch" },
  { n: "2", t: "live discussions every weekend" },
  { n: "18", t: "modules, in 7 disciplines" },
  { n: "8", t: "teachers, led by a psychiatrist" },
  { n: "400+", t: "hours possible, from 90" },
] as const;

/** The new /psychology-internship: how the clinic works, one whole session. */
export function ClinicPage({ v }: V) {
  const now = v.start;
  return (
    <Frame v={v} path="/psychology-internship">
      <Head scene="clinic"
        small="Psychology internship, Ahmedabad and online"
        title="A psychology internship with real patients"
        lead="Interview patients yourself in Ahmedabad, under a psychiatrist's supervision. Online, you join the live discussions every weekend. Led by Dr. Sarthak Dave, MBBS, MD (Psychiatry)."
      >
        <p className="p-facts">
          <span>90 to 400 hours and more. You choose.</span>
          {now ? <span>{now}</span> : null}
        </p>
        <div className="p-acts"><WhatsApp v={v} /></div>
      </Head>

      <section className="p-part p-numbers" aria-label="In numbers">
        <ul>
          {NUMBERS.map((x) => <li key={x.t}><b>{x.n}</b><span>{x.t}</span></li>)}
        </ul>
      </section>

      <Part title="One session with a patient" tone="white">
        <p>{v.when} Every patient agrees before students join, and you are never alone with a patient.</p>
        <div className="p-session">
        <Steps
          items={[
            { title: "You arrive at the clinic", text: "You belong to a group of five." },
            { title: "Two of you take the patient", text: "Full history, mental status examination, assessment." },
            { title: "Three more join the discussion", text: "All five talk it through and agree on a treatment plan." },
            { title: "The psychiatrist corrects it", text: "You present the plan. The psychiatrist shows you what to change, and why." },
            { title: "You write the case sheet", text: "Then you add the case to your log." },
            { title: "You swap", text: "The next two take the next patient. Everyone gets equal turns." },
          ]}
        />
        <Drawing src="consulting" alt="Drawing: a student interviews a patient at a table while another student listens." />
        </div>
      </Part>

      <Part title="One discussion, online or in person" tone="tint">
        <div className="p-session">
          <Steps
            items={DISCUSSION}
          />
          <Drawing src="online" alt="Drawing: a student at home with headphones joins the discussion on her laptop." />
        </div>
        <p>Online, you join these discussions, not the patient room. They count towards your internship hours.</p>
      </Part>

      <Part id="week" title="One week">
        <ul className="p-weekGrid">
          {WEEK.map(([d, live]) => (
            <li key={d} className={live ? "p-both" : undefined}>
              <b>{d}</b>
              <span>{live ? "Live discussion" : "Patients"}<small>{live ? "from 8 am onwards" : `from ${v.sessions.morning} or ${v.sessions.evening}`}</small></span>
            </li>
          ))}
        </ul>
        <p className="p-quiet">Blue days are for everyone, online or in person. On the other days you see patients in person: you choose your days.</p>
      </Part>

      <Part id="one-case" title="One case, from start to finish" tone="white">
        <p className="p-say">{JOURNEY.patient}</p>
        <p className="p-quiet">An invented patient with depression.</p>
        <Steps items={CASE.slice(0, 4)} />
        <div>
        <Fold title="Then the plan, the therapy and the follow-up" hint="Steps 5 to 9">
          <Steps from={5} items={CASE.slice(4)} />
        </Fold>
        <Fold title="See the finished case sheet" hint="An example">
          <dl className="p-rows">
            {CASE_SHEET.rows.map((r) => (
              <div key={r.k}><dt>{points(r.k).join(" and ")}</dt><dd>{capital(points(r.v).join(". ").replace(/\. ([a-z])/g, (_, c: string) => `. ${c.toUpperCase()}`))}</dd></div>
            ))}
          </dl>
        </Fold>
        </div>
        <p>{JOURNEY_FOOT} <a href="/syllabus">See the syllabus</a>.</p>
      </Part>

      <Part id="different" title="How is it different from college?">
        <p>Your degree gives you the theory. We take every topic to the patient.</p>
        <div className="p-versus" role="table" aria-label="At college and at VIBHA">
          <div role="row"><b role="columnheader">In most college courses</b><b role="columnheader">At VIBHA</b></div>
          {COLLEGE_VS.map((x) => <div key={x.college} role="row"><span role="cell">{x.college}</span><span role="cell">{x.vibha}</span></div>)}
        </div>
      </Part>

      <Part title="Who is it for?" tone="tint">
        <dl className="p-answers">
          {WHO_FOR.map((w) => <div key={w.title}><dt>{w.title}</dt><dd>{w.text}</dd></div>)}
        </dl>
        <p>No degree needed, no upper age limit. You must be 16 or over. Under 18, a parent or guardian agrees.</p>
      </Part>

      <Part title="Good to know">
        <div>
          <Fold title="Can I come in person if my college did not send me?"><p>{answer("come in person")}</p></Fold>
          <Fold title="Can I do only the internship?"><p>{answer("only the internship")}</p></Fold>
          <Fold title="Do I get a certificate?"><p>Yes, when you attend, finish your work and pass. The internship letter is separate. <a href="/certificate">Certificate and letter</a></p></Fold>
          <Fold title="What does it cost?"><p>Your fee depends on your college, your hours and how you join. You get your exact fee before you decide. Fees are not refundable once paid. <a href="/fees">Fees and dates</a></p></Fold>
          <Fold title="Why learn medicines if I will not prescribe?"><p>{answer("medicines")}</p></Fold>
          <Fold title="What do I wear, and which language do I need?"><p>Bring your own white coat. Patients speak English, Hindi or Gujarati. If you speak no Gujarati, your group helps you.</p></Fold>
          <Fold title="Do you help me find a room?"><p>We give you addresses and tips.</p></Fold>
          <Fold title="What do I keep afterwards?"><p>Your batch&apos;s Discord community, and invitations to later VIBHA discussions.</p></Fold>
        </div>
      </Part>

      <Part id="colleges" title="For colleges" tone="tint">
        <p className="p-say">Send your students for a supervised clinical internship.</p>
        <div className="p-halves">
          <div className="p-half"><h3>Your students get</h3><Ticks items={COLLEGES.gets} /></div>
          <div className="p-half"><h3>How we work together</h3><Ticks items={COLLEGES.partnering.map((x) => x.replace("cohort", "batch"))} /></div>
        </div>
        <p>Call Kavya Bothra, Chief Operating Officer: <a href={v.phone.href}><span className="p-keep">{v.phone.text}</span></a></p>
      </Part>
    </Frame>
  );
}
