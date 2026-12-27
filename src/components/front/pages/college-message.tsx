type Join = "person" | "online";

/** What a student can send to the college before paying. In person and online say different true things. */
export function collegeText(join: Join): string {
  return [
    "Dear Sir or Madam,",
    "I am [your name, course and year]. I would like to do my internship with VIBHA School of Psychology, Ahmedabad.",
    join === "person"
      ? "I would join in person. In a group of five, students interview patients and plan the treatment, and a psychiatrist corrects the plan. At the weekend there are live discussions with psychiatrists. Dr. Sarthak Dave, MBBS, MD (Psychiatry), leads the teaching."
      : "I would join online. Every weekend there are live discussions with psychiatrists, and there are assignments. I would not meet patients online. Dr. Sarthak Dave, MBBS, MD (Psychiatry), leads the teaching.",
    "It is skills training by a private provider. It is not an RCI recognised qualification, a degree or a licence to practise.",
    "Before I pay, please tell me:\n1. Do you accept an internship letter from them?\n2. How many hours do I need?\n3. What must the letter say?",
    "Thank you.",
  ].join("\n\n");
}

const WAYS = [["person", "I join in person"], ["online", "I join online"]] as const;

/** The message, ready to copy (public/front/pages.js). Without a script the words can still be read and selected. */
export function CollegeMessage() {
  return (
    <div className="p-letter" data-letter="">
      <div className="p-pick" role="group" aria-label="How will you join?">
        {WAYS.map(([k, label], i) => (
          <button key={k} type="button" data-way={k} aria-pressed={i === 0}>{label}</button>
        ))}
      </div>
      {WAYS.map(([k], i) => <p key={k} className="p-letterText" data-text={k} hidden={i > 0}>{collegeText(k)}</p>)}
      <div className="p-letterActs">
        <button type="button" className="btn btn-lime" data-copy="">Copy the message</button>
        <a className="btn btn-line" data-mail="" href={`mailto:?subject=${encodeURIComponent("Will you accept this internship?")}&body=${encodeURIComponent(collegeText("person"))}`}>Open in email</a>
      </div>
      <p className="p-quiet" role="status" data-said="" />
    </div>
  );
}
