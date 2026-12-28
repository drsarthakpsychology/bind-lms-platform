import { FeeHelper } from "../fee-helper";
import { Frame, type V } from "../frame";
import { Facts, GO, Head, More, Note, Part, Steps, Ticks } from "../parts";
import { RECORDINGS } from "../words";

const INCLUDED = [
  ["Patient sessions, in a group of five", true, false],
  ["Case papers corrected by a psychiatrist", true, false],
  ["Weekend discussions with psychiatrists, live", true, true],
  ["Assignments with written feedback", true, true],
  [`Our app, with recordings of the discussions ${RECORDINGS}`, true, true],
] as const;

export function FeesPage({ v }: V) {
  return (
    <Frame v={v} path="/fees">
      <Head path="/fees" photo="352" caption="Students write in class." answer="You get your exact fee, with GST, before you decide." lead="It depends on your college, your hours, and in person or online." />

      <section className="p-part p-fee" aria-labelledby="fee-title">
        <h2 id="fee-title">Choose three things</h2>
        <p className="p-under">The green button takes your choice to WhatsApp.</p>
        <FeeHelper cohort={v.batch} whatsapp={v.whatsapp} hours={v.hours} />
        <p className="p-refund"><b>Fees are not refundable once paid.</b> If we cancel the batch before it starts and offer no other, you get the full amount back, nothing taken away. <a href="#refund">The whole rule</a></p>
      </section>

      <Part id="dates" title="When does it start?" note={<><Note title="Exams?">Tell Kavya your dates before you pay.</Note><Note title="Three friends or more?">Joining together costs less. Ask us.</Note></>}>
        <p className="p-big">{v.full ? `${v.start}. Ask for the next one.` : (v.start ?? "Ask us for the next start")}</p>
        {v.seats ? <p><b>{v.seats}</b>, {v.confirmed}</p> : null}
        <Facts items={[
          { k: "Patient sessions, in person", v: v.when },
          { k: "Discussions, for everyone", v: "Saturday and Sunday, from 8 am onwards." },
          { k: "How long", v: "It depends on your hours. In person, 180 hours take about 3 months. Online, you can reach 90 hours in 3 months." },
        ]} />
      </Part>

      <Part title="What is included?">
        <table className="p-table">
          <thead><tr><th scope="col"><span className="sr">What</span></th><th scope="col">In person</th><th scope="col">Online</th></tr></thead>
          <tbody>{INCLUDED.map(([what, ...has]) => <tr key={what}><th scope="row">{what}</th>{has.map((x, i) => <td key={i}>{x ? <b>Yes</b> : "No"}</td>)}</tr>)}</tbody>
        </table>
        <p>The certificate and the internship letter are earned, not bought. <a href="/certificate">Certificate</a></p>
      </Part>

      <Part title="How do I pay?">
        <Steps items={[
          { title: "Write to us", text: "On WhatsApp, or call. Tell us your college, your hours and how you join." },
          { title: "Talk to Kavya", text: "He answers your questions and tells you your exact fee." },
          { title: "Decide, then pay", text: "You may visit us first, for a short time and free. The seat is yours when you pay and we confirm it by email." },
        ]} />
        <Ticks items={["UPI, bank transfer, card or cash. GST is included.", "Paying in parts works only through your bank (EMI), if your bank offers it."]} />
        {v.gstin ? <p className="soft">GSTIN {v.gstin}</p> : null}
      </Part>

      <Part id="refund" title="Can I get my money back?">
        <p className="p-say">No. Fees are not refundable once paid.</p>
        <p>Also not if you stop, miss sessions or your plans change. Only what we write to you in an email, before you pay, counts as an exception. A call or a WhatsApp message does not.</p>
        <h3>If we change something</h3>
        <Ticks items={[
          "We cancel the batch before it starts and offer no other: you get the full amount back, nothing taken away.",
          "We move the start date: you get a seat on the new date. If it does not suit you, you may ask us to keep your fee for a later batch within twelve months.",
          "You were charged twice, or charged but got no seat: write to us within seven days with the payment number. We check it and refund a double payment in full.",
        ]} />
        <a className="p-go" href={GO.refund}>Read the full refund policy</a>
      </Part>

      <Part title="What if I must miss a day?">
        <Ticks items={[
          "Patient sessions, in person: up to 2 leaves a month. Ask on WhatsApp.",
          "Illness: medical leave by email, with a recent medical certificate.",
          `Discussions: watch the recording in the app. It stays ${RECORDINGS}. You must still attend at least half of them live to get your certificate.`,
        ]} />
      </Part>

      <More v={v} ids={["no-price", "extra", "seats", "transfer", "invoice"]} />
    </Frame>
  );
}
