/** What a student can ask Patient decisions for. Names only, safe in the browser. */
export const DECISION_TOPICS = [
  { id: "all", label: "Everything", line: "A mix, with the ones you got wrong." },
  { id: "risk", label: "Risk and emergencies", line: "Suicide, violence, crisis, medical danger." },
  { id: "assess", label: "Asking and assessing", line: "What to ask, and how." },
  { id: "treat", label: "Treatment and teamwork", line: "Therapy, medicines, working with others." },
  { id: "family", label: "Children and families", line: "Parents, schools, protection." },
  { id: "bounds", label: "Trust and boundaries", line: "Secrets, gifts, contact, limits." },
  { id: "law", label: "Law and ethics", line: "What to do, and the law behind it." },
  { id: "refer", label: "When to refer", line: "Continue, refer, or stop." },
] as const;
export type DecisionTopic = (typeof DECISION_TOPICS)[number]["id"] | "again";
export const isDecisionTopic = (x: unknown): x is DecisionTopic => x === "again" || DECISION_TOPICS.some((t) => t.id === x);
/** The topics that need the ethics switch. */
export const LAW_TOPICS: ReadonlySet<string> = new Set(["law", "refer"]);
