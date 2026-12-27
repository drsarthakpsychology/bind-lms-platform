import { FeeHelper } from "../fee-helper";
import { Frame, type V } from "./frame";
import { GO, Drawing, Head, Part, Steps, Ticks } from "./parts";

/** Also read by search engines: the same words as on the page. */
export const FEES_QUESTIONS = [
  { q: "What does the psychology internship cost?", a: "Your fee depends on your college, your hours and how you join. Ask on WhatsApp and get your exact fee before you decide." },
  { q: "Can I pay in parts?", a: "Only through your bank (EMI), if your bank offers it. VIBHA itself does not take the fee in parts." },
  { q: "Is GST included?", a: "Yes. The fee we tell you includes GST." },
  { q: "Can I get a refund?", a: "Fees are not refundable once paid. If we cancel a batch before it starts and do not offer another one, we refund the fees you paid for it in full." },
] as const;

export function FeesPage({ v }: V) {
  return (
    <Frame v={v} path="/fees">
      <Head
        small="Fees and dates"
        title="Get your exact fee in one message"
        lead="Fees are not the same for everybody. They depend on your college, your hours, and in person or online. Choose three things, and WhatsApp opens with your question. You get your exact fee, including GST, before you decide."
        side={<div className="p-fee"><FeeHelper cohort={v.batch} whatsapp={v.whatsapp} hours={v.hours} /></div>}
      />

      <Part title="What is included?" tone="white">
        <div className="p-halves">
          <div className="p-half">
            <h3>In person, in Ahmedabad</h3>
            <Ticks items={["Patient sessions, in a group of five", "Case papers corrected by a psychiatrist", "Weekend discussions with psychiatrists", "Assignments with written feedback", "Our app, with recordings of the discussions for 3 months"]} />
          </div>
          <div className="p-half">
            <h3>Online</h3>
            <Ticks items={["Weekend discussions with psychiatrists, live", "Assignments with written feedback", "Our app, with recordings of the discussions for 3 months"]} />
            <p className="p-quiet">You do not meet patients online.</p>
          </div>
        </div>
        <p>
          The certificate and the internship letter are earned, not bought. <a href="/certificate">See how</a>.
        </p>
      </Part>

      <Part id="dates" title="When does it start?" tone="blue">
        <p className="p-big">{v.full ? `${v.start}. Ask for the next one.` : (v.start ?? "Ask us for the next start")}</p>
        {v.seats ? (
          <div>
            <p className="p-say">{v.seats}</p>
            <p className="p-quiet">{v.confirmed?.replace("confirmed", "Confirmed")}</p>
          </div>
        ) : null}
        <dl className="p-answers">
          <div>
            <dt>Patient sessions, in person</dt>
            <dd>{v.sessions ? `Weekdays, morning from ${v.sessions.morning} onwards or evening from ${v.sessions.evening} onwards.` : "Weekdays, morning or evening."}</dd>
          </div>
          <div>
            <dt>Discussions, for everyone</dt>
            <dd>Saturday and Sunday, from 8 am onwards.</dd>
          </div>
          <div>
            <dt>How long</dt>
            <dd>A few weeks to three months or more. It depends on your hours.</dd>
          </div>
        </dl>
      </Part>

      <Part title="How do I pay?">
        <div className="p-session">
          <Steps
            items={[
              { title: "Write to us", text: "On WhatsApp, or call. Tell us your college, your hours and how you join." },
              { title: "Talk to Kavya", text: "He answers your questions and tells you your exact fee." },
              { title: "Decide, then pay", text: "Your seat is confirmed when you pay." },
            ]}
          />
          <Drawing src="reception" alt="Drawing: a student arrives at the desk and is welcomed." />
        </div>
        <Ticks
          items={[
            "Our fees include GST.",
            "Paying in parts works only through your bank (EMI), if your bank offers it. VIBHA itself does not take the fee in parts.",
            "You come with friends? Ask for the group discount.",
          ]}
        />
        {v.gstin ? <p className="p-quiet">GSTIN {v.gstin}</p> : null}
      </Part>

      <Part title="Can I get my money back?" tone="tint">
        <p className="p-say">No. Fees are not refundable once paid.</p>
        <p>This stays true if you stop, miss sessions or your plans change. You see it again before you pay, and you can ask Kavya anything first.</p>
        <div className="p-half">
          <h3>If we change something</h3>
          <Ticks
            items={[
              "We cancel the batch before it starts and offer no other: you get back the full fee you paid for it.",
              "We move the start date: you get a seat on the new date. If the new date does not suit you, you may ask for a credit for a later batch within twelve months.",
              "You were charged twice: write to us within seven days, and we refund the second payment in full.",
            ]}
          />
        </div>
        <a className="p-go" href={GO.refund}>
          Read the full refund policy
        </a>
      </Part>

      <Part title="What if I must miss a day?" tone="white">
        <Ticks
          items={[
            "Exams: tell Kavya your dates before you pay.",
            "Patient sessions: up to 2 leaves a month. Ask on WhatsApp the same day.",
            "Illness: medical leave by email, with a recent medical certificate.",
            "Discussions: if you miss one, watch the recording in the app. You must still attend at least half of them live to get your certificate.",
          ]}
        />
      </Part>
    </Frame>
  );
}
