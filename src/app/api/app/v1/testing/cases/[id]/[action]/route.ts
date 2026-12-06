import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { convertSchema, interpretSchema, isCaseAction, openSchema, orNotFound, reportSchema, scoreSchema, TESTING_APP_GATE } from "@/lib/app-api/testing";
import { markConversion, markInterpretation, markReport, markScoring, openStep } from "@/lib/testing/server";

export const runtime = "nodejs";

/**
 * POST /api/app/v1/testing/cases/:id/:action, one step of a case, marked on
 * the server with the website's own functions:
 *   score     { given }               -> { result, next }  (the convert sheet)
 *   convert   { given, pass? }        -> { result, next }  (the interpret choices) | { locked: true }
 *   open      { step, pass? }         -> { sheet } | { locked: true }   (coming back to a step)
 *   interpret { choice, pass? }       -> the reading's result | { locked: true }
 *   report    { text, pass? }         -> the rubric's result and the model paragraph | { locked: true }
 * `pass` is the signed proof the step before sent back. The first try at a
 * step is kept; later tries come back marked as practice.
 */
export const POST = appRoute<{ id: string; action: string }>({ auth: "bearer", gates: [TESTING_APP_GATE] }, async ({ user, params, body, limitWrite }): Promise<unknown> => {
  const action = params.action;
  if (!isCaseAction(action)) throw new ApiFail("not_found");
  const id = String(params.id ?? "");
  const me = user.profile.id;
  const limit = () => limitWrite(`app:testing:${me}`, 40);
  switch (action) {
    case "score": {
      const b = await body(scoreSchema, 16_000);
      await limit();
      return orNotFound(await markScoring(me, id, b.given));
    }
    case "convert": {
      const b = await body(convertSchema, 16_000);
      await limit();
      return orNotFound(await markConversion(me, id, b.given, b.pass));
    }
    case "open": {
      const b = await body(openSchema, 4_000);
      await limit();
      return orNotFound(await openStep(me, id, b.step, b.pass));
    }
    case "interpret": {
      const b = await body(interpretSchema, 4_000);
      await limit();
      return orNotFound(await markInterpretation(me, id, b.choice, b.pass));
    }
    case "report": {
      const b = await body(reportSchema, 24_000);
      await limit();
      return orNotFound(await markReport(me, id, b.text, b.pass));
    }
  }
});
