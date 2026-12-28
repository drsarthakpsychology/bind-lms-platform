import { LEGAL } from "@/lib/legal-constants";
import s from "./letter.module.css";

const Tick = ({ children }: { children: React.ReactNode }) => (
  <p className={s.tick}>
    <span aria-hidden className={s.box} />
    <span>{children}</span>
  </p>
);

/** One page for the parent or guardian of a student under 18: what they say yes to, and blank lines to sign. `name` null: a blank for the name. */
export function ParentLetter({ name }: { name: string | null }) {
  const who = name ?? "____________________";
  return (
    <article aria-label="Letter to the parent" className={s.paper}>
      <p className={s.who}>{LEGAL.registeredAddress}</p>
      <h2>Your yes for {who}</h2>
      <p>Dear parent or guardian, {who} is under 18 and wants to learn with us. For this we need your signed yes. Please read this page first.</p>
      <section>
        <h3>The training</h3>
        <p>VIBHA teaches clinical psychology: live discussions, lectures, assignments and practice cases. It does not replace a degree, and it is not a licence to treat patients.</p>
      </section>
      <section>
        <h3>Real patients</h3>
        <p>Students who come in person talk to real patients in Ahmedabad, always in a group, with a psychiatrist who leads. No student is ever alone with a patient. Some of what they hear can be sad or heavy. What a patient says stays private.</p>
      </section>
      <section>
        <h3>What we keep</h3>
        <p>About the student: name, contact details, photo, attendance and course work. About you: your name, phone number and this page, which only our full admins can open. We do not sell any of it. You can ask to see it, or to have it deleted.</p>
      </section>
      <section>
        <h3>Your questions</h3>
        <p>Call Kavya Bothra on {LEGAL.phone}, or write to {LEGAL.contactEmail}. You can take back each yes at any time in the same way.</p>
      </section>
      <section className={s.sign}>
        <Tick>Yes, {who} may take this training. I am their parent or legal guardian, and I accept the Terms on vibhapsychology.com/policies/terms for them.</Tick>
        <div>
          <h3>Asked apart: photos and videos</h3>
          <p>May VIBHA show photos and videos of {who} on its website and social media? A no changes nothing about the training.</p>
          <div className={s.ticks}><Tick>Yes</Tick><Tick>No</Tick></div>
        </div>
        <div className={s.ticks}><span>I am the</span><Tick>mother</Tick><Tick>father</Tick><Tick>legal guardian</Tick></div>
        <div className={s.lines}>
          {["Your name", "Your phone number", "The student turns 18 in (month and year)", "Date", "Signature"].map((l) => (
            <p key={l} className={s.line}>{l}</p>
          ))}
        </div>
      </section>
    </article>
  );
}
