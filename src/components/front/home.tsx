import { seatText, withText } from "../../../public/front/fee.js";
import type { FrontMedia, FrontView } from "@/lib/front/facts";
import { FeeHelper } from "./fee-helper";
import { HelpLine } from "./help-line";
import { HeroPicture, PICTURE, PLAY_PAGE } from "./hero-picture";
import { Chat, Cross } from "./icons";
import { App, Learn, OneCase, TryOne, Week } from "./learn";
import { artSize } from "./step-art";
import { CALL, DOCTORS, HEADLINE, INCLUDED, LEAD, LINKS, QUESTIONS, rooms, SAFE, SMALL, STEPS } from "./words";

/**
 * The homepage, part by part (the plan agreed on 27 December 2026).
 * Server only: this is drawn to plain HTML in src/lib/front/render.ts, so no
 * React is sent to the visitor. What moves lives in public/front.
 */
type V = { v: FrontView };

/** Opens the small panel; without a script it opens WhatsApp itself. */
const WhatsApp = ({ v, className = "", children = "Write on WhatsApp" }: V & { className?: string; children?: React.ReactNode }) => (
  <a className={`btn btn-lime ${className}`} data-join="" target="_blank" rel="noopener" href={withText(v.whatsapp, seatText(v.batch, "person").replace(", in person in Ahmedabad", ""))}>
    <Chat />
    {children}
  </a>
);

function Art({ name, className, first }: { name: string; className?: string; first?: boolean }) {
  const [w, h] = artSize(name);
  // A drawing made by our own code: the picture service of Next.js has nothing to add to it.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/api/front/art/${name}.svg`} width={w} height={h} alt="" loading={first ? "eager" : "lazy"} decoding="async" className={className} />;
}
const More = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a className="more" href={href}>
    {children}
  </a>
);

/* ------------------------------------------------------------- top and part 1 */

function Top({ v }: V) {
  return (
    <header className="v-top">
      <a className="v-brand" href="#top" aria-label={v.name}>
        VIBHA
      </a>
      <nav aria-label="Main">
        <a className="v-wide" href="#fees">Get my fee</a>
        <a className="v-wide" href="#doctors">Doctors</a>
        <a href={LINKS.login}>Login</a>
        <WhatsApp v={v} className="v-stick" />
      </nav>
    </header>
  );
}

function First({ v }: V) {
  return (
    <div className="v-first">
      <div className="v-words">
        <p className="v-small">{SMALL}</p>
        <h1 id="title">
          <span>{HEADLINE[0]}</span> <span>{HEADLINE[1]}</span>
        </h1>
        <p className="v-lead">{LEAD}</p>
        {v.start ? (
          <ul className="v-facts">
            <li className="keep">{v.start}</li>
          </ul>
        ) : null}
        <div className="v-acts">
          <WhatsApp v={v} />
          <a className="btn btn-line" href="#fees">Get my fee</a>
        </div>
      </div>
      <section className="v-show" aria-labelledby="rooms-title">
        <h2 className="sr" id="rooms-title">The clinic, room by room</h2>
        <HeroPicture v={v} />
        <p className="v-note">
          <span>Tap a question. These are drawings.</span>
          <button type="button" className="v-again" hidden>Play again</button>
          {PLAY_PAGE ? <a className="btn btn-line v-door" href={PLAY_PAGE}>Play</a> : null}
        </p>
        {PICTURE.ownRooms ? null : (
          <>
            <div className="v-rooms" role="group" aria-label="Seven rooms, seven questions">
              {rooms(v).map((r, i) => (
                <button type="button" key={r.id} data-room={r.id} aria-pressed={i === 0}>{r.q}</button>
              ))}
            </div>
            <div className="v-answers">
              {rooms(v).map((r, i) => (
                <article key={r.id} data-answer={r.id} className={i === 0 ? "on" : undefined}>
                  <h3>{r.q}</h3>
                  <p>{r.a}</p>
                </article>
              ))}
            </div>
          </>
        )}
        <p className="sr" aria-live="polite" id="v-say" />
      </section>
    </div>
  );
}

/* --------------------------------------------------------------------- part 2 */

function How({ v, media }: V & { media: FrontMedia }) {
  const film = media.sessionVideo;
  return (
    <section className="s s-how" id="how" aria-labelledby="how-title">
      <div className="in">
        <h2 id="how-title">
          <span>Will I only watch?</span> <strong>No.</strong>
        </h2>
        {film ? (
          <video className="film" controls preload="none" playsInline poster={film.poster} src={film.src}>
            {film.captions ? <track kind="captions" src={film.captions} srcLang="en" label="English" default /> : null}
          </video>
        ) : null}
        <ol className="comic">
          {STEPS.map((t, i) => (
            <li key={t} className={`k${i + 1}`}>
              <Art name={`step-${i + 1}`} />
              <p>
                <b aria-hidden>{i + 1}</b>
                <span>{t}</span>
              </p>
            </li>
          ))}
          <li className="k6">
            <p>
              <strong>Patients are in person only.</strong>{" "}
              {v.sessions ? `Weekdays, morning from ${v.sessions.morning} onwards or evening from ${v.sessions.evening} onwards.` : "Weekdays, morning or evening."}{" "}
              There are discussions on weekends too.
            </p>
            <More href={LINKS.how}>See how the clinic works</More>
          </li>
        </ol>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- part 3 */

function Fees({ v }: V) {
  return (
    <section className="s s-fees" id="fees" aria-labelledby="fees-title">
      <div className="in">
        <div className="fee-words">
          <h2 id="fees-title">What does it cost, and when?</h2>
          <p className="big">Fees are not the same for everybody: they depend on your college, your hours, and in person or online.</p>
          <p>Choose three things, and WhatsApp opens with your question. You get your exact fee, including GST, before you decide.</p>
        </div>
        <div className="fee-card">
          <h3>Get your exact fee in one message</h3>
          <FeeHelper cohort={v.batch} whatsapp={v.whatsapp} hours={v.hours} />
        </div>
        {v.start || v.seats ? (
          <div className={`board${v.seatsLeft ? "" : " one"}`}>
            {v.seatsLeft ? (
              <p className="board-n">
                <b>{v.seatsLeft}</b>
                <span>
                  {v.seatsLeft === 1 ? "seat left" : "seats left"}
                  <small>{v.confirmed}</small>
                </span>
              </p>
            ) : null}
            {v.start ? (
              <p className="board-t">
                {v.start}. <span>{v.full ? "Ask for the next one." : "Ask for a seat."}</span>
              </p>
            ) : null}
          </div>
        ) : null}
        <div className="gets">
          {(["person", "online"] as const).map((k) => (
            <div key={k}>
              <h3>Included {k === "person" ? "in person" : "online"}</h3>
              <ul>
                {INCLUDED[k].map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="refund">
          <p>
            <strong>Fees are not refundable once paid.</strong> You see this again before you pay, and you can ask Kavya anything first. If we cancel the batch before it starts and offer no other, you get your full fee back.
          </p>
          <More href={LINKS.fees}>Fees and dates</More>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- part 4 */

function Doctors({ v, media }: V & { media: FrontMedia }) {
  // Photos replace the initials all together, never one by one.
  const photos = DOCTORS.every((d) => media.doctors[d.name]);
  return (
    <section className="s s-doctors" id="doctors" aria-labelledby="doctors-title">
      <div className="in">
        <div className="doc-words">
          <h2 id="doctors-title">Who corrects me?</h2>
          <p className="big">Dr. Sarthak Dave, MD Psychiatry, leads the teaching and supervises the patient sessions.</p>
        </div>
        <ul className="faces">
          {DOCTORS.map((d) => (
            <li key={d.name}>
              {photos ? (
                // eslint-disable-next-line @next/next/no-img-element -- the page is plain HTML, without the picture service
                <img src={media.doctors[d.name]} alt="" width={400} height={400} loading="lazy" decoding="async" />
              ) : (
                <span className="face" aria-hidden>{d.initials}</span>
              )}
              <strong>{d.name}</strong>
              <span>{d.role}</span>
            </li>
          ))}
        </ul>
        {v.trained || v.workshops ? (
          <div className="counts">
            {v.workshops ? (
              <p>
                <b><small>More than</small> {v.workshops.toLocaleString("en-IN")}</b>
                <span>students came to our <strong className="keep">4-hour</strong> workshops</span>
              </p>
            ) : null}
            {v.trained ? (
              <p>
                <b>{v.trained.toLocaleString("en-IN")}</b>
                <span>{v.trained === 1 ? "student" : "students"} on our platform</span>
              </p>
            ) : null}
          </div>
        ) : null}
        <More href={LINKS.doctors}>Meet the doctors</More>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- part 5 */

function Letter() {
  return (
    <div className="letters" aria-hidden>
      <div className="paper paper-b">
        <b>Certificate</b>
        <i /><i /><i /><i /><i />
        <svg viewBox="0 0 120 50" width="120" height="50" fill="none" stroke="#1f35e0" strokeWidth="4" strokeLinecap="round"><path d="M6 34C16 4 26 4 24 26s10-20 18-14-4 24 6 18 10-18 18-12 2 14 14 8 16-10 32-8" /></svg>
      </div>
      <div className="paper paper-a">
        <span>VIBHA</span>
        <b>Internship letter</b>
        <i /><i /><i /><i /><i /><i /><i /><i />
        <em />
      </div>
    </div>
  );
}

function College() {
  return (
    <section className="s s-college" id="college" aria-labelledby="college-title">
      <div className="in">
        <h2 id="college-title">Will my college accept it?</h2>
        <Letter />
        <div className="col-words">
          <p className="big">
            <strong>So far, our students&rsquo; colleges have accepted our internship letter. Every college has its own rules, so ask yours before you pay.</strong>
          </p>
          <p>
            The letter says your name, your dates, your hours and what you did. Tell us what your college needs: we can change the letter during the internship. Online students get the same certificate and letter. They say that you joined online.
          </p>
          <p>
            <strong>Your certificate is signed by Dr. Sarthak Dave, MD Psychiatry.</strong> You get it when you attend, finish your work and pass the last test. Everybody can try it again. Paying alone is not enough.
          </p>
          <p>
            <strong>This is skills training by a private provider. It is not an RCI recognised qualification, a degree or a licence to practise.</strong>
          </p>
          <More href={LINKS.certificate}>Certificate and letter</More>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- part 6 */

function Safe({ media }: { media: FrontMedia }) {
  const photo = media.roomPhoto;
  return (
    <section className="s s-safe" id="safe" aria-labelledby="safe-title">
      <div className="in">
        <h2 id="safe-title">Is it safe?</h2>
        <ul className="safe-list">
          {SAFE.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <More href={LINKS.parents}>Send this to your parents</More>
        <Art name="safe" className="safe-art" />
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- the page is plain HTML, without the picture service
          <img className="room-photo" src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} loading="lazy" decoding="async" />
        ) : null}
        {media.words.length ? (
          <div className="said">
            <h3>What students say</h3>
            {media.words.slice(0, 3).map((w) => (
              <figure key={w.id}>
                {w.words.map((x) => (
                  <div key={x.question}>
                    <p className="soft">{x.question}</p>
                    <blockquote>{x.text}</blockquote>
                  </div>
                ))}
                {w.name ? <figcaption>{w.name}</figcaption> : null}
              </figure>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* --------------------------------------------------------- part 7 and the close */

function Questions() {
  return (
    <section className="s s-ask" id="questions" aria-labelledby="ask-title">
      <div className="in">
        <h2 id="ask-title">What else do students ask?</h2>
        <div className="folds">
          {QUESTIONS.map((x) => (
            <details key={x.q} name="ask">
              <summary>
                <h3>{x.q}</h3>
              </summary>
              <p>{x.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function CallForm({ v }: V) {
  return (
    <details className="call" id="call" open>
      <summary>
        <h3>No WhatsApp? Ask us to call you.</h3>
      </summary>
      {/* Folded on a phone, before it is drawn; without a script it stays open. */}
      <script dangerouslySetInnerHTML={{ __html: 'if(matchMedia("(max-width:699px)").matches)document.getElementById("call").open=false' }} />
      <form action="/api/front/call" method="post">
        <label>
          <span>Name</span>
          <input name="name" type="text" autoComplete="name" required minLength={2} maxLength={80} />
        </label>
        <label>
          <span>Phone number</span>
          <input name="phone" type="tel" autoComplete="tel" inputMode="tel" required maxLength={24} />
        </label>
        {/* A trap for robots: people never see it, and a filled one is thrown away. */}
        <label className="trap" aria-hidden>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
        <fieldset>
          <legend className="sr">How do you want to join?</legend>
          <label><input type="radio" name="how" value="person" defaultChecked /><span>In person</span></label>
          <label><input type="radio" name="how" value="online" /><span>Online</span></label>
        </fieldset>
        <p className="call-note" data-note="" data-failed={CALL.failed} role="alert" hidden>
          <span data-said="" /> <a href={v.phone.href}>{v.phone.text}</a>
        </p>
        <button type="submit" className="btn btn-blue" data-label="Ask for a call">Ask for a call</button>
        <p className="soft">{CALL.promise}</p>
      </form>
      <p className="call-done" data-done="" tabIndex={-1} hidden>{CALL.thanks}</p>
    </details>
  );
}

function Close({ v }: V) {
  return (
    <section className="s s-close" id="ask" aria-labelledby="close-title">
      <div className="in">
        <div className="close-words">
          <h2 id="close-title">
            <span>{HEADLINE[0]}</span> <span>{HEADLINE[1]}</span>
          </h2>
          <WhatsApp v={v} />
        </div>
        <Art name="close" className="close-art" />
        <CallForm v={v} />
      </div>
    </section>
  );
}

function Bottom({ v }: V) {
  return (
    <footer className="v-foot">
      <div className="in">
        <p className="v-brand">VIBHA</p>
        <address>
          {v.address ? <span>{v.address}</span> : null}
          <a href={v.phone.href}>{v.phone.text}</a>
        </address>
        <nav aria-label="More pages">
          <a href={LINKS.syllabus}>Syllabus</a>
          <a href={LINKS.parents}>For parents</a>
          <a href={LINKS.free}>Free self-checks</a>
          <a href={LINKS.policies}>Policies</a>
        </nav>
        <HelpLine />
      </div>
    </footer>
  );
}

/* --------------------------------------------------------- the panel and the bar */

function Join({ v }: V) {
  return (
    <dialog className="v-panel" id="join" aria-labelledby="join-title">
      <div className="v-in">
        <div className="v-ph">
          <h2 id="join-title">How do you want to join?</h2>
          <button type="button" className="v-x" data-close="" aria-label="Close"><Cross /></button>
        </div>
        <div className="v-two">
          <a className="btn btn-lime" target="_blank" rel="noopener" href={withText(v.whatsapp, seatText(v.batch, "person"))}>In person in Ahmedabad</a>
          <a className="btn btn-lime" target="_blank" rel="noopener" href={withText(v.whatsapp, seatText(v.batch, "online"))}>Online</a>
        </div>
        <div className="v-qr">
          {(["person", "online"] as const).map((k) => (
            <figure key={k}>
              {/* eslint-disable-next-line @next/next/no-img-element -- drawn by our own server, only when the panel opens */}
              <img src={`/api/front/code?how=${k}`} width={200} height={200} alt="Code to scan with your phone" loading="lazy" />
              <figcaption>{k === "person" ? "In person: scan with your phone" : "Online: scan with your phone"}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </dialog>
  );
}

export function Home({ v, media }: V & { media: FrontMedia }) {
  return (
    <>
      <a className="skip" href="#title">Go to the text</a>
      <div id="top" />
      {v.announcement ? <p className="news">{v.announcement}</p> : null}
      <Top v={v} />
      <main>
        <First v={v} />
        <How v={v} media={media} />
        <Learn />
        <Week v={v} />
        <OneCase />
        <App />
        <TryOne />
        <Fees v={v} />
        <Doctors v={v} media={media} />
        <College />
        <Safe media={media} />
        <Questions />
        <Close v={v} />
      </main>
      <Bottom v={v} />
      <nav className="v-bar" aria-label="Always here">
        <WhatsApp v={v} />
        <a className="btn btn-white" href="#fees">Get my fee</a>
      </nav>
      <Join v={v} />
    </>
  );
}
