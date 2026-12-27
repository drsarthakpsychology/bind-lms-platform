import { CRISIS } from "@/components/free/crisis";
import { CLINIC_CALL, DEFENCE_GAME, MEMORY_PAIRS } from "@/components/home/content";
import { CALM_TOOLS } from "@/lib/free/calm";
import { INSTRUMENTS } from "@/lib/free/tests";
import { Frame, type V } from "./frame";
import { MatchGame, QuizGame } from "./games";
import { Head, Part } from "./parts";

/** The new /free: help first, nothing sold. */
export function FreePage({ v }: V) {
  return (
    <Frame
      v={v}
      path="/free"
      close={false}
      bar={
        <>
          <a className="btn btn-lime" href={CRISIS.href}>Call {CRISIS.number}, free help</a>
          <a className="btn btn-white" href="/free/help">Who to see</a>
        </>
      }
    >
      <Head
        small="Free for everyone"
        title="Check in with yourself. Then breathe."
        lead="Private self-checks and calm exercises. No sign-up. Your answers never leave your phone."
        picture={{ src: "online", alt: "Drawing: a young woman with headphones smiles at her desk." }}
      />
      <section className="p-part p-crisisRow" aria-label="Help right now">
        <div className="p-one">
          <div className="p-crisis">
            <strong>Need to talk to someone right now?</strong>
            <p>
              Call <a href={CRISIS.href}>{CRISIS.name} {CRISIS.number}</a> or <a href={CRISIS.altHref}>{CRISIS.alt}</a>. It is free, confidential, and open 24 hours a day in many Indian languages.
            </p>
            <p>If you or someone else is in immediate danger, call <a href={`tel:${CRISIS.emergency}`}>{CRISIS.emergency}</a>.</p>
          </div>
        </div>
      </section>

      <Part id="tests" title="Self-checks" tone="white">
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

      <Part id="calm" title="Calm" tone="tint">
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

      <section id="games" className="p-part p-white p-wideBody">
        <div className="p-partIn">
          <h2>Think like a clinician</h2>
          <div className="p-games">
            <QuizGame title="What do you do?" rounds={CLINIC_CALL} />
            <QuizGame title="Spot the defence" rounds={DEFENCE_GAME.map((g) => ({ q: `“${g.quote}”`, options: g.options, a: g.a }))} />
            <MatchGame pairs={MEMORY_PAIRS} />
          </div>
        </div>
      </section>
    </Frame>
  );
}
