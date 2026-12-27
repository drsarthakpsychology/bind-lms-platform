import { CRISIS } from "@/components/free/crisis";
import { CLINIC_CALL, DEFENCE_GAME, MEMORY_PAIRS } from "@/components/home/content";
import { CALM_TOOLS } from "@/lib/free/calm";
import { INSTRUMENTS } from "@/lib/free/tests";
import { Frame, type V } from "../frame";
import { MatchGame, QuizGame } from "./games";
import { Head, Part } from "../parts";

/** The new /free: help first, nothing sold. */
export function FreePage({ v }: V) {
  return (
    <Frame
      v={v}
      path="/free"
      bar={
        <>
          <a className="btn btn-lime" href={CRISIS.href}>Call {CRISIS.number}</a>
          <a className="btn btn-line" href="/free/help">Who to see</a>
        </>
      }
    >
      {/* No picture: a face beside these words would look like somebody who is unwell. */}
      <Head path="/free" word="Free self-checks"
        title="Check in with yourself. Then breathe."
        answer="Private. No sign-up." lead="Your answers never leave your phone."
      />
      <Part id="now" title="Need to talk to someone right now?">
        <div className="p-crisis">
          <a href={CRISIS.href}><b>{CRISIS.number}</b><span>{CRISIS.name}, free, day and night</span></a>
          <a href={CRISIS.altHref}><b>{CRISIS.alt}</b><span>{CRISIS.name}, the same help line</span></a>
          <a href={`tel:${CRISIS.emergency}`}><b>{CRISIS.emergency}</b><span>You or someone else is in danger</span></a>
        </div>
        <p>{CRISIS.name} is confidential, open 24 hours a day, and speaks many Indian languages.</p>
      </Part>

      <Part id="tests" title="Self-checks">
        <p>The questionnaires clinicians use. They cannot diagnose anything. Your result tells you whether talking to a professional is a good idea.</p>
        <ul className="p-tools">
          {INSTRUMENTS.map((t) => (
            <li key={t.id}>
              <a href={`/free/tests/${t.id}`}>
                <span><b>{t.short}</b><span>{t.measures}. {t.name}, {t.minutes} min</span></span>
                <em>Start</em>
              </a>
            </li>
          ))}
        </ul>
      </Part>

      <Part id="calm" title="Calm">
        <ul className="p-tools">
          {CALM_TOOLS.map((c) => (
            <li key={c.id}>
              <a href={`/free/calm/${c.id}`}>
                <span><b>{c.title}</b><span>{c.text} {c.minutes}</span></span>
                <em>Open</em>
              </a>
            </li>
          ))}
        </ul>
      </Part>

      <Part title="Psychologist, psychiatrist or counsellor?">
        <p>Who does what, when to go, and what to do in a crisis. In plain words.</p>
        <a className="p-go" href="/free/help">Read who to see</a>
      </Part>

      <section id="games" className="p-part p-gamesPart">
        <h2>Think like a clinician</h2>
        <div className="p-games">
          <QuizGame title="What do you do?" rounds={CLINIC_CALL} />
          <QuizGame title="Spot the defence" rounds={DEFENCE_GAME.map((g) => ({ q: `“${g.quote}”`, options: g.options, a: g.a }))} />
          <MatchGame pairs={MEMORY_PAIRS} />
        </div>
      </section>
    </Frame>
  );
}
