/**
 * The fee helper: three taps write the WhatsApp message. Nothing is saved and
 * nothing is sent; it also works with fewer taps. One file for everybody: the
 * server draws the questions from it (src/components/front/fee-helper.tsx) and
 * the browser writes the message with it, so the words can never differ.
 */
const HOURS = [30, 90, 180];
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

/** The message of the button "Write on WhatsApp" on every page without its own. */
export const seatText = (cohort) => `Hi VIBHA, I want to ask about a seat in ${batch(cohort)}. My name is `;

/** "https://wa.me/91..." with the message ready to send. */
export const withText = (href, text) => `${href}?text=${encodeURIComponent(text)}`;

/** Makes one helper live, and with it all WhatsApp buttons of its page. Returns a function that stops it. */
export function wireFee(form) {
  const go = form.querySelector("[data-fee-go]");
  const said = form.querySelector("[data-fee-said]");
  const offered = (form.dataset.hours ?? "").split(",").filter(Boolean).map(Number);
  // Every WhatsApp button of the page (data-chat): what was chosen travels along, also in the bar and at the bottom.
  const others = [...form.ownerDocument.querySelectorAll("a[data-chat]")];
  const write = () => {
    const picked = asks(offered).map((q) => +(form.querySelector(`input[data-ask="${q.id}"]:checked`)?.value ?? -1));
    const text = feeText(form.dataset.cohort, picked, offered);
    for (const a of [go, ...others]) a.href = withText(form.dataset.wa, text);
    if (said) said.textContent = `${text.trim()} ...`;
  };
  write();
  form.addEventListener("change", write);
  // After Back the browser puts the earlier answers in again, some only once the page is loaded and without a "change": read them then.
  addEventListener("pageshow", write);
  return () => {
    form.removeEventListener("change", write);
    removeEventListener("pageshow", write);
  };
}
