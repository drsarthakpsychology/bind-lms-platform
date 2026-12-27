/**
 * The fee helper: three taps write the WhatsApp message. Nothing is saved and
 * nothing is sent; it also works with fewer taps. One file for everybody: the
 * server draws the questions from it (src/components/front/fee-helper.tsx) and
 * the browser writes the message with it, so the words can never differ.
 */
const HOURS = [90, 180];
/** The three questions. hours: the courses he offers (the fact "courses"); more and not sure are always there. */
export const asks = (hours = HOURS) => [
  { id: "how", ask: "How do you join?", say: [["In person", "I want to join in person in Ahmedabad"], ["Online", "I want to join online"]] },
  { id: "hours", ask: "How many hours?", say: [...hours.map((n) => [String(n), `for ${n} hours`]), ...(hours.length ? [["More", `for more than ${Math.max(...hours)} hours`]] : []), ["Not sure", "I am not sure about the hours"]] },
  { id: "come", ask: "Who is joining?", say: [["Alone", "I am joining alone"], ["With friends", "I am joining with friends"], ["Through my college", "I am joining through my college"]] },
];

const batch = (cohort) => cohort || "the next batch";

/** picked: the number of the answer to each question, or -1. */
export function feeText(cohort, picked, hoursOffered = HOURS) {
  const got = asks(hoursOffered).map((q, i) => (picked[i] >= 0 ? q.say[picked[i]][1] : ""));
  let [first, hours] = got;
  if (hours.startsWith("for ")) {
    first = `${first || "I want to join"} ${hours}`;
    hours = "";
  }
  const said = [first, hours, got[2]].filter(Boolean).join(". ");
  return `Hi VIBHA, I want to know my exact fee for ${batch(cohort)}. ${said ? `${said}. ` : ""}My name is `;
}

/** The message of the button "Write on WhatsApp": how is "person" or "online". */
export function seatText(cohort, how) {
  return `Hi VIBHA, I want to ask about a seat in ${batch(cohort)}, ${how === "online" ? "online" : "in person in Ahmedabad"}. My name is `;
}

/** "https://wa.me/91..." with the message ready to send. */
export const withText = (href, text) => `${href}?text=${encodeURIComponent(text)}`;

/** Makes one helper live. Returns a function that stops it. */
export function wireFee(form) {
  const go = form.querySelector("[data-fee-go]");
  const said = form.querySelector("[data-fee-said]");
  const offered = (form.dataset.hours ?? "").split(",").filter(Boolean).map(Number);
  const write = () => {
    const text = feeText(form.dataset.cohort, asks(offered).map((q) => +(form.querySelector(`input[data-ask="${q.id}"]:checked`)?.value ?? -1)), offered);
    go.href = withText(form.dataset.wa, text);
    if (said) said.textContent = `${text.trim()} ...`;
  };
  // The browser may put earlier answers back after Back: read them once.
  write();
  form.addEventListener("change", write);
  return () => form.removeEventListener("change", write);
}
