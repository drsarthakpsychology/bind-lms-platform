"use client";

import * as React from "react";
import { fieldClass, primaryButton, quietButton, Section } from "@/components/ds";
import { MobileChoiceList } from "@/components/mobile/mobile-choice-list";
import type { DesignSpec, PickOne } from "@/lib/lab/practical";
import { mentions } from "@/lib/lab/report";
import { cn } from "@/lib/utils";

/**
 * Stage 2: the student is now the experimenter. They name the design, the
 * independent and dependent variables and the controls of the run they just
 * did (pick), then write the hypothesis (type). First answers are scored.
 */

type Score = { right: number; total: number };

function One({ title, spec, picked, onPick }: { title: string; spec: PickOne; picked: number | null; onPick: (i: number) => void }) {
  return (
    <Section title={title}>
      <div className="flex max-w-[65ch] flex-col gap-3">
        <p className="type-body">{spec.q}</p>
        <MobileChoiceList mix={spec.q} label={title} options={spec.options} correct={[spec.answer]} picked={picked === null ? [] : [picked]} revealed={picked !== null} onPick={onPick} />
        {picked !== null ? (
          <p className="type-small" role="status">
            <b>{picked === spec.answer ? "Right." : "Not quite."}</b> {spec.why}
          </p>
        ) : null}
      </div>
    </Section>
  );
}

export function DesignStage({ spec, onDone }: { spec: DesignSpec; onDone: (score: Score) => void }) {
  const [design, setDesign] = React.useState<number | null>(null);
  const [iv, setIv] = React.useState<number | null>(null);
  const [dv, setDv] = React.useState<number | null>(null);
  const [controls, setControls] = React.useState<number[]>([]);
  const [controlsChecked, setControlsChecked] = React.useState(false);
  const [hypo, setHypo] = React.useState("");
  /** What was missing on the first check of the hypothesis (null until checked). */
  const [hypoFirst, setHypoFirst] = React.useState<string[] | null>(null);
  const [hypoNow, setHypoNow] = React.useState<string[] | null>(null);

  const okControls = spec.controls.options.map((o, i) => (o.ok ? i : -1)).filter((i) => i >= 0);
  const controlsRight = controlsChecked && controls.length === okControls.length && okControls.every((i) => controls.includes(i));
  const answered = design !== null && iv !== null && dv !== null && controlsChecked && hypoFirst !== null;

  function checkHypothesis() {
    const missing = spec.hypothesis.needs.filter((n) => !mentions(hypo, n.words)).map((n) => n.label);
    if (hypoFirst === null) setHypoFirst(missing);
    setHypoNow(missing);
  }

  const score: Score = { right: [design === spec.design.answer, iv === spec.iv.answer, dv === spec.dv.answer, controlsRight, hypoFirst !== null && hypoFirst.length === 0].filter(Boolean).length, total: 5 };

  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      <div className="space-y-2">
        <h2 className="type-h2">Now you are the experimenter</h2>
        <p className="max-w-[65ch] type-body text-muted-foreground">Describe the experiment you just took part in. Your first answer to each part is the one that counts.</p>
      </div>

      <One title="The design" spec={spec.design} picked={design} onPick={setDesign} />
      <One title={spec.ivTitle ?? "Independent variable"} spec={spec.iv} picked={iv} onPick={setIv} />
      <One title="Dependent variable" spec={spec.dv} picked={dv} onPick={setDv} />

      <Section title="Controls">
        <div className="flex max-w-[65ch] flex-col gap-3">
          <p className="type-body">{spec.controls.q}</p>
          <MobileChoiceList multi mix={spec.controls.q} label="Controls" options={spec.controls.options.map((o) => o.text)} correct={okControls} picked={controls} revealed={controlsChecked} onPick={(i) => setControls((c) => (c.includes(i) ? c.filter((x) => x !== i) : [...c, i]))} />
          {!controlsChecked ? (
            <button type="button" className={cn(quietButton, "self-start")} disabled={!controls.length} onClick={() => setControlsChecked(true)}>
              Check my controls
            </button>
          ) : (
            <div className="space-y-2" role="status">
              <p className="type-small font-bold">{controlsRight ? "All right." : "Not quite. Here is each one."}</p>
              <ul className="space-y-2 type-small">
                {spec.controls.options.map((o) => (
                  <li key={o.text}>
                    <b>{o.ok ? "Controlled" : "Not controlled"}:</b> {o.text}. {o.why}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Section>

      <Section title="Hypothesis">
        <div className="flex max-w-[65ch] flex-col gap-3">
          <label htmlFor="lab-hypothesis" className="type-body">
            Write the hypothesis for this experiment in one sentence. Say which way you expect the result to go.
          </label>
          <textarea id="lab-hypothesis" rows={3} value={hypo} onChange={(e) => setHypo(e.target.value)} className={cn(fieldClass, "min-h-24")} />
          <button type="button" className={cn(quietButton, "self-start")} disabled={hypo.trim().length < 12} onClick={checkHypothesis}>
            Check my hypothesis
          </button>
          {hypoNow !== null ? (
            <div className="space-y-2" role="status">
              <p className="type-small">
                {hypoNow.length === 0 ? <b>It names the conditions, the measure and a direction.</b> : <><b>Missing:</b> {hypoNow.join(", ")}. Add it and check again.</>}
              </p>
              <p className="type-small">
                <b>One way to write it:</b> {spec.hypothesis.model}
              </p>
              <p className="type-small">
                <b>The null hypothesis:</b> {spec.hypothesis.nullModel}
              </p>
              <p className="type-small text-muted-foreground">This check only looks for the three parts. It cannot tell if the sentence reads well.</p>
            </div>
          ) : null}
        </div>
      </Section>

      <div className="flex flex-col items-start gap-2">
        {answered ? (
          <p className="type-body font-semibold" role="status">
            {score.right} of {score.total} right first time.
          </p>
        ) : (
          <p className="type-small text-muted-foreground">Answer all five parts to go on.</p>
        )}
        <button type="button" className={primaryButton} disabled={!answered} onClick={() => onDone(score)}>
          See your data
        </button>
      </div>
    </div>
  );
}
