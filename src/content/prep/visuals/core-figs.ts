import { R, fig, type Concept } from "./kit";

/** Figures drawn for the core fields: the spike, Erikson and Kohlberg ladders, Kelley's grid, emotion theories and the five sheaths. */
export const CORE_FIGS: Concept[] = [
  fig("fig-action-potential", R(["biological"], /action potential|resting potential|depolari[sz]|repolari[sz]|hyperpolari[sz]|refractory period|all.or.none/i), "action-potential", [], "Follow the line: resting near minus 70, a climb to threshold, the sharp sodium spike, the fall as potassium leaves, a dip below rest, then back. The shaded part is the refractory period."),
  fig("fig-erikson-ladder", R(["developmental", "personality-theories"], /erikson|psychosocial (stage|crisis|crises)|identity (versus|vs\.?) role confusion|generativity|integrity (versus|vs\.?) despair/i), "erikson-ladder", [], "Read the ladder from the bottom: each age brings a crisis, and a good resolution brings a strength, from hope in infancy to wisdom in old age."),
  fig("fig-kohlberg-ladder", R(["developmental"], /kohlberg|heinz|preconventional|postconventional|moral (reasoning|development) stage/i), "kohlberg-ladder", [], "Three levels, two stages each: reasoning moves from avoiding punishment and self interest, through approval and law, to social contract and universal principles."),
  fig("fig-kelley-grid", R(["social"], /kelley|covariation|consensus.{0,40}distinctiveness|distinctiveness.{0,40}consistency/i), "kelley-covariation", [], "Low consensus, low distinctiveness and high consistency point to the person; all three high point to the situation."),
  fig("fig-emotion-theories", R(["learning-motivation-emotion"], /james.?lange|cannon.?bard|schachter|two.factor theory of emotion|appraisal theory|lazarus/i), "emotion-theories", [], "Compare the order of steps in each row: body first, body and feeling together, arousal plus a label, or appraisal first."),
  fig("fig-panchakosha", R(["indian-psychology"], /kosha|panchakosha|five sheaths|annamaya|pranamaya|manomaya|vijnanamaya|anandamaya/i), "panchakosha", [], "Five nested sheaths from the body outward to bliss within; Vedanta places the self beyond all five."),
];
