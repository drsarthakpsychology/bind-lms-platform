import { TopicScene, type SceneId } from "../scene";

/** Addresses inside the app. These pages are plain HTML, so a plain link is right (a Link of Next.js would need its script). */
export const GO = { home: "/", refund: "/policies/refund", certificate: "/policies/certificate" } as const;

/** The start of a page: what it is, in one look. */
export function Head({ scene, small, title, lead, children, side }: {
  /** The topic: its picture stands beside the words on a laptop. */
  scene: SceneId;
  small: string;
  title: string;
  lead: React.ReactNode;
  children?: React.ReactNode;
  /** Something to use beside the words (the fee helper). The picture then stands under the words, on a phone under the helper. */
  side?: React.ReactNode;
}) {
  return (
    <section className={`p-head p-head-${scene} ${side ? "p-headSide" : ""}`}>
      <div className="p-headWords">
        <p className="p-small">{small}</p>
        <h1>{title}</h1>
        <p className="p-lead">{lead}</p>
        {children}
      </div>
      {side}
      <TopicScene id={scene} first={!side} />
    </section>
  );
}

/** A still drawing. A plain picture file: no script, about 5 KB sent. */
export function Drawing({ src, alt }: { src: string; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- plain HTML page, and an SVG gains nothing from the picture service
  return <img className="p-drawing" src={`/front/rooms/${src}.svg`} alt={alt} width={900} height={620} loading="lazy" decoding="async" />;
}

/** One question of the page and its answer: heading at the left on a laptop, above on a phone. */
export function Part({ id, title, tone, children }: { id?: string; title: string; tone?: "white" | "tint" | "blue"; children: React.ReactNode }) {
  return (
    <section id={id} className={`p-part ${tone ? `p-${tone}` : ""}`}>
      <div className="p-partIn">
        <h2>{title}</h2>
        <div className="p-partBody">{children}</div>
      </div>
    </section>
  );
}

export function Ticks({ items }: { items: readonly React.ReactNode[] }) {
  return (
    <ul className="p-ticks">
      {items.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  );
}

/** Only for things that happen one after the other. */
export function Steps({ from = 1, items }: {
  /** The number of the first step, when a list goes on in a second one. */
  from?: number;
  items: readonly { title: string; text?: React.ReactNode }[] }) {
  return (
    <ol className="p-steps" start={from} style={from > 1 ? { counterReset: `n ${from - 1}` } : undefined}>
      {items.map((x) => (
        <li key={x.title}>
          <h3>{x.title}</h3>
          {x.text ? <p>{x.text}</p> : null}
        </li>
      ))}
    </ol>
  );
}

export function Fold({ id, title, hint, children }: { id?: string; title: React.ReactNode; hint?: string; children: React.ReactNode }) {
  return (
    <details id={id} className="p-fold">
      <summary>
        <span>
          {title}
          {hint ? <small>{hint}</small> : null}
        </span>
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 7l6 6 6-6" />
        </svg>
      </summary>
      <div className="p-foldIn">{children}</div>
    </details>
  );
}

/** The content file joins short points with a middle dot; here they become a list again. */
export const points = (text: string) => text.split(/\s*\u00b7\s*/).map((x) => x.trim()).filter(Boolean);
export const capital = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
