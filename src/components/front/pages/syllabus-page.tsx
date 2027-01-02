import {
  DEFENCES, DISCIPLINES, DISORDERS, DISORDER_FIELDS, DISORDER_FOOT, INTERVIEW, MEDICINES, MIX_EXAMPLE, MIXER, MIXER_NOTE, MODULES, MSE,
  PSYCHOMETRIC, RED_FLAGS, RULE_OUT, SCENARIOS, SIDE_OR_SYMPTOM, THERAPIES,
} from "@/components/home/content";
import { Frame, type V } from "../frame";
import { LEARN, type Sub as Topic } from "../groups";
import { capital, Fold, Head, Part, points } from "../parts";
import { Photo } from "../photo";
import { slugOf as slug } from "../slug";

type Module = (typeof MODULES)[number];
type Disorder = (typeof DISORDERS)[number];

const and = (x: string) => x.replace(/ & /g, " and ");
const sentence = (x: string) => capital(points(x).join("; "));

/** Two modules every two weeks, in order (WEEKS_TIMELINE); 17 and 18 stand outside the weeks. */
const GROUPS = [
  ...Array.from({ length: 8 }, (_, i) => ({ title: `Weeks ${i * 2 + 1} to ${i * 2 + 2}`, modules: MODULES.slice(i * 2, i * 2 + 2) })),
  { title: "Also in the programme", modules: MODULES.slice(16) },
];

/** Each therapy stands in the module whose words name it. */
const THERAPY_PLACE: Record<string, readonly string[]> = {
  "09": ["CBT", "REBT", "Exposure and ERP", "Behavioural activation", "Hypnotherapy"],
  "10": ["DBT", "ACT", "Person-centred", "Existential", "Gestalt", "Narrative", "Transactional analysis", "Motivational interviewing", "Mindfulness", "Positive psychology"],
  "12": ["Couple and family", "Grief counselling"],
  "15": ["Trauma-focused work"],
};

function Dots({ items }: { items: readonly string[] }) {
  return <ul className="p-dots">{items.map((x) => <li key={x}>{capital(x)}</li>)}</ul>;
}

/** `under`: the heading above it, so that no level is left out for people who listen to the page. */
function Sub({ title, under = 3, children }: { title: string; under?: 2 | 3; children: React.ReactNode }) {
  const H = under === 2 ? "h3" : "h4";
  return <div className="p-sub"><H>{title}</H>{children}</div>;
}

function Pairs({ items }: { items: readonly { k: string; v: React.ReactNode }[] }) {
  return <dl className="p-pairs">{items.map((x) => <div key={x.k}><dt>{x.k}</dt><dd>{x.v}</dd></div>)}</dl>;
}

function DisorderFold({ d }: { d: Disorder }) {
  return (
    <Fold id={slug(d.name)} title={and(d.name)}>
      <p>&ldquo;{d.says.replace(/^\((.+?)\)\s*/, "")}&rdquo;{/^\(/.test(d.says) ? ` (${d.says.match(/^\((.+?)\)/)![1].toLowerCase()})` : ""}</p>
      <Pairs items={DISORDER_FIELDS.map((x) => ({ k: x.label, v: x.key === "mse" ? sentence(d[x.key]) : d[x.key] }))} />
      <p className="p-alarm"><b>Red flag</b>{d.redFlag}</p>
    </Fold>
  );
}

const TherapyList = ({ n }: { n: string }) => (
  <Pairs items={THERAPIES.filter((t) => THERAPY_PLACE[n].includes(t.name)).map((t) => ({ k: t.name, v: t.text }))} />
);

/** What opens under a module besides its topics. */
function extras(n: string): React.ReactNode {
  if (n === "02")
    return (
      <div className="p-inner">
        <Fold title="The psychiatric interview">
          {INTERVIEW.map((g) => <Sub key={g.title} title={g.title}><Dots items={g.items} /></Sub>)}
        </Fold>
        <Fold title="The mental status examination (MSE)">
          <Pairs items={MSE.map((m) => ({ k: m.title, v: m.text }))} />
          <p>A father calls his son &ldquo;just moody&rdquo;. A structured MSE shows pressured speech and grandiosity, a picture the family never thought to mention.</p>
        </Fold>
      </div>
    );
  if (n === "03") return <Pairs items={DEFENCES.map((d) => ({ k: d.title, v: d.text }))} />;
  if (n === "04")
    return (
      <div className="p-inner">
        <Fold title="The tests">
          <Pairs items={PSYCHOMETRIC.map((p) => ({ k: p.group, v: p.tests.join(", ") }))} />
        </Fold>
      </div>
    );
  if (n === "07")
    return (
      <>
        <p>No chemistry, no prescribing. You learn the common medicine names and their side effects, so you can tell when a symptom comes from the medicine and not the illness. Brand names used in Indian clinics are taught too.</p>
        <div className="p-inner">
          {MEDICINES.map((m) => (
            <Fold key={m.group} id={slug(m.group)} title={m.group}>
              <Pairs items={[{ k: "Common names", v: m.names }, { k: "Watch for", v: m.watch }]} />
            </Fold>
          ))}
        </div>
        <Sub title="Side effect or symptom?"><Pairs items={SIDE_OR_SYMPTOM.map((x) => ({ k: x.q, v: x.a }))} /></Sub>
        <div className="p-alarm">
          <b>Red flags: get medical help now, and tell the psychiatrist</b>
          <span>{sentence(RED_FLAGS)}</span>
        </div>
      </>
    );
  if (n === "08") return <Sub title="Rule it out first"><Pairs items={RULE_OUT.map((r) => ({ k: r.title, v: r.text }))} /></Sub>;
  if (n === "09") return <Sub title="The therapies"><TherapyList n={n} /></Sub>;
  if (n === "10")
    return (
      <>
        <Sub title="The therapies"><TherapyList n={n} /></Sub>
        <div className="p-inner">
          {MIXER.map((m) => (
            <Fold key={m.who} title={m.who} hint={capital(m.age)}>
              <Pairs items={m.plan.map((p) => ({ k: p.when, v: p.what }))} />
            </Fold>
          ))}
        </div>
        <Fold title="One plan in full, with the reasons" hint="An example">
          <p>{MIX_EXAMPLE.patient}</p>
          <Pairs items={MIX_EXAMPLE.plan.map((p) => ({ k: p.when, v: p.what.map(([name, why]) => `${name}: ${why}`).join(" ") }))} />
        </Fold>
        <p className="soft">{MIXER_NOTE}</p>
      </>
    );
  if (n === "12" || n === "15") return <Sub title="The therapies"><TherapyList n={n} /></Sub>;
  return null;
}

const HINTS: Record<string, string> = {
  "02": "With the full interview and MSE",
  "04": "With the tests",
  "07": "With the six medicine groups",
  "09": "CBT, REBT, exposure and more",
  "10": "DBT, ACT, Gestalt and more, with three example plans",
};

function ModuleFold({ m }: { m: Module }) {
  const mine = DISORDERS.filter((d) => d.module === m.n);
  return (
    <Fold id={`module-${Number(m.n)}`} title={`${Number(m.n)}. ${m.title.replace(" (throughout)", "")}`} hint={m.n === "17" ? "Throughout the programme" : HINTS[m.n]}>
      <Dots items={points(m.text)} />
      {extras(m.n)}
      {mine.length ? <div className="p-inner">{mine.map((d) => <DisorderFold key={d.name} d={d} />)}</div> : null}
      {mine.length ? <p className="soft">{DISORDER_FOOT}</p> : null}
    </Fold>
  );
}

/** One sub-group: what it is, and the way to its disorders, medicines and modules below. */
function Ways({ x }: { x: Topic }) {
  const to = [
    ...[...(x.disorders ?? []), ...(x.medicines ?? [])].map((name) => ({ href: `#${slug(name)}`, word: and(name) })),
    ...x.at.map((n) => ({ href: `#module-${n}`, word: `Module ${n}` })),
    ...(x.subject ? [{ href: "#subjects", word: "The subject" }] : []),
  ];
  return <>{x.text}<span className="p-to">{to.map((t) => <a key={t.href} href={t.href}>{t.word}</a>)}</span></>;
}

export function SyllabusPage({ v }: V) {
  return (
    <Frame v={v} path="/syllabus">
      <Head path="/syllabus" photo="443" caption="A student writes study notes." answer="To interview, to examine, to plan the treatment." lead="In order, from the first interview to your final portfolio." />

      <Part id="learn" title="What you learn">
        <div className="p-groups">
          {LEARN.map((g) => (
            <Fold key={g.id} id={g.id} title={g.title} hint={g.line}>
              <Pairs items={g.subs.map((x) => ({ k: x.name, v: <Ways x={x} /> }))} />
            </Fold>
          ))}
        </div>
        <p>For each disorder you learn what it looks like in the clinic, what to ask, what to rule out, the medicines, the therapy plan and the red flag.</p>
      </Part>

      <Photo id="506" className="p-wide" sizes="(max-width:699px) 83vw, 100vw" caption="Dr. Sarthak Dave explains, in class." />

      <Part title="The modules, in order">
        <p className="p-say">Every disorder ends with the same work: a treatment plan, a therapy plan and counselling. In person, a psychiatrist or a clinical psychologist corrects it.</p>
        <div>
          <Fold id="modules" title="All modules" hint="Week by week, with every topic">
            <div className="p-weeks">
              {GROUPS.map((g) => (
                <div key={g.title} className="p-week">
                  <h3>{g.title}</h3>
                  <div>{g.modules.map((m) => <ModuleFold key={m.n} m={m} />)}</div>
                </div>
              ))}
            </div>
          </Fold>
        </div>
      </Part>

      <Part id="what-do-you-do-when" title="What do you do when…">
        <div>
          {SCENARIOS.map((x) => (
            <Fold key={x.when} title={x.when}>
              <Sub under={2} title="You learn to"><Dots items={x.learn} /></Sub>
            </Fold>
          ))}
        </div>
      </Part>

      <Part id="subjects" title="The subjects behind it">
        <p>Each discipline, and how to run a practice. Counselling skills run through every one.</p>
        <div>
          {DISCIPLINES.map((d) => (
            <Fold key={d.name} title={d.name}><Dots items={points(d.text)} /></Fold>
          ))}
        </div>
      </Part>
    </Frame>
  );
}
