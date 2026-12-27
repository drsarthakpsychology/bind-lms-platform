/**
 * The 3D pictures of the website: one world with the city of the homepage.
 * The files in public/front/scenes come from the workshop as they are.
 *
 *   TopicScene   the picture of one topic, at the top of its page and of its sheet
 *   Thing        a small object: menu, "Next", cards
 *
 * Only the one file that fits is loaded: phone or wide by the shape of the
 * place, day or evening by the time in India (a line of script, because the
 * pages are made once for everybody). public/front/scenes/scene.js then gives
 * the picture a little depth; it chooses by the same two rules.
 */
const ALT = {
  clinic: "Toy scene: students and a doctor sit in a circle with a patient in a bright room.",
  syllabus: "Toy scene: a library with a big open book on its roof, students with books in front.",
  week: "Toy scene: students wait at the bus stop beside the clinic.",
  online: "Toy scene: a student at home joins the discussion on a big screen.",
  fees: "Toy scene: a ticket shop with a calendar in front.",
  certificate: "Toy scene: students in gowns in front of a college with a clock, beside a certificate.",
  doctors: "Toy scene: doctors in white coats in front of a house with a big stethoscope.",
  parents: "Toy scene: parents and students sit together under a tree beside the clinic.",
  questions: "Toy scene: people around a pavilion with a big question mark.",
  free: "Toy scene: people try games at a stall with a striped roof.",
  contact: "Toy scene: a blue telephone box beside the clinic.",
} as const;
export type SceneId = keyof typeof ALT;
const FILES = "/front/scenes";
const IN_INDIA = `h=+new Intl.DateTimeFormat("en-GB",{hour:"numeric",hourCycle:"h23",timeZone:"Asia/Kolkata"}).format(new Date())`;
const choose = (id: SceneId, wide: string) => `(function(s){var i=s.previousElementSibling,p=i.parentElement,${IN_INDIA};i.src="${FILES}/${id}-"+(${wide}?"wide":"phone")+"-"+(h<5||h>16?"evening":"day")+".webp"})(document.currentScript)`;

export function TopicScene({ id, sheet, first }: { id: SceneId; sheet?: boolean; first?: boolean }) {
  return (
    <div className={sheet ? "n-scene" : "p-scene"} data-scene={id}>
      {/* eslint-disable-next-line @next/next/no-img-element -- plain HTML page, and the file is already small */}
      <img alt={sheet ? "" : ALT[id]} fetchPriority={first ? "high" : undefined} decoding="async" />
      <script dangerouslySetInnerHTML={{ __html: choose(id, sheet ? "0" : "p.clientWidth/p.clientHeight>1.6") }} />
      {sheet ? null : <noscript dangerouslySetInnerHTML={{ __html: `<img src="${FILES}/${id}-phone-day.webp" alt="">` }} />}
    </div>
  );
}

export type ThingId = "brain" | "bubbles" | "calendar" | "certificate" | "chairs" | "clipboard" | "firstaid" | "heart" | "key" | "laptop" | "pillbox" | "plant" | "stethoscope" | "ticket";
/** Always beside words that say the same, so it is silent for a screen reader. */
export function Thing({ id, className }: { id: ThingId; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- plain HTML page, and the file is already small
  return <img src={`${FILES}/objects/${id}.webp`} width={320} height={320} alt="" loading="lazy" decoding="async" className={className} />;
}
