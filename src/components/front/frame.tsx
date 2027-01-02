import { withText } from "../../../public/front/fee.js";
import type { FrontView } from "@/lib/front/facts";
import { trial } from "@/lib/front/live";
import { LEGAL } from "@/lib/legal-constants";
import { Arrow, Lens } from "./icons";
import { ALSO, MENU, messageOf, nextOf, POLICIES } from "./menu";
import type { Question } from "./questions";

/**
 * THE FRAME of every public page: top, laptop menu, phone bar, "Next", bottom
 * and the menu itself. Every link works without a script; public/front/nav.js
 * makes the menu and the search open in place.
 */
export type V = { v: FrontView };
/** `live={false}`: a trial page that is not plain HTML; its links lead to the other trial pages. In plain HTML ../../lib/front/html.ts does that for the whole page. */
type Way = { live?: boolean };
/** These pages are plain HTML, so a plain link is right (a Link of Next.js would need its script). */
const HOME = "/";
const here = (href: string, path: string) => (href === path ? ("page" as const) : path.startsWith(`${href}/`) ? ("true" as const) : undefined);

/** The one main button. `data-chat`: on /fees it carries what was chosen (public/front/fee.js). */
export function WhatsApp({ v, path, className = "", children = "Write on WhatsApp" }: V & { path: string; className?: string; children?: React.ReactNode }) {
  return <a className={`btn btn-lime ${className}`} data-chat="" target="_blank" rel="noopener" href={withText(v.whatsapp, messageOf(path, v))}>{children}</a>;
}

/** Opens the menu; without a script it goes to the list of pages at the bottom. */
export const MenuButton = ({ className = "", children = "Menu" }: { className?: string; children?: React.ReactNode }) => (
  <a className={`s-menuGo ${className}`} href="#pages" data-menu="" role="button" aria-haspopup="dialog">{children}</a>
);

/** The search field with a place for what it finds. public/front/find.js does the finding, on the phone itself. */
export function Find({ v, id, label = "Search a question" }: V & { id: string; label?: string }) {
  return (
    <div className="s-find" data-find="" data-wa={withText(v.whatsapp, "Hi VIBHA, my question is: ")}>
      <label className="sr" htmlFor={id}>{label}</label>
      <span className="s-field"><Lens /><input id={id} type="search" placeholder={label} autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="search" maxLength={120} /></span>
      <div data-found="" hidden />
      <p className="sr" role="status" data-count="" />
    </div>
  );
}

/** One question, folded. `data-say` holds other words for the search. */
export function Ask({ x }: { x: Question }) {
  return (
    <details className="q" id={`q-${x.id}`} data-say={x.say}>
      <summary>{x.q}</summary>
      <div><p>{x.a}</p>{x.go ? <a href={x.go.href}>{x.go.label}</a> : null}</div>
    </details>
  );
}

/** The whole menu: search first, then every page with one line. */
export function Menu({ v, path, live = true }: V & Way & { path: string }) {
  return (
    <dialog className="s-menu" id="menu" aria-labelledby="menu-title">
      <div className="s-menuTop">
        <h2 id="menu-title">Menu</h2>
        <button type="button" data-shut="">Close</button>
      </div>
      <Find v={v} id="menu-find" />
      <div data-rest="">
        <ul className="s-rows">
          {MENU.map((x) => (
            <li key={x.href}><a href={trial(x.href, live)} aria-current={here(x.href, path)}><b>{x.word}</b><span>{x.line}</span></a></li>
          ))}
        </ul>
        <p className="s-also">
          <a href={trial(HOME, live)} aria-current={here("/", path)}>Home</a>
          {[...ALSO, POLICIES].map((x) => <a key={x.href} href={trial(x.href, live)} aria-current={here(x.href, path)}>{x.word}</a>)}
          <a href="/login">Log in</a>
        </p>
      </div>
    </dialog>
  );
}

export function Top({ v, path, sells = true, live = true, quiet = false }: V & Way & { path: string; sells?: boolean; quiet?: boolean }) {
  return (
    <header className={quiet ? "s-top s-quiet" : "s-top"}>
      <div className="s-topIn">
        <a className="s-brand" href={trial(HOME, live)} aria-label={`${v.name}, home`}>VIBHA</a>
        <nav aria-label="Main" className="s-words">
          {MENU.map((x) => <a key={x.href} href={trial(x.href, live)} aria-current={here(x.href, path)}>{x.word}</a>)}
        </nav>
        {path === "/login" ? null : <a className="s-login" href="/login">Log in</a>}
        <MenuButton className="s-topMenu" />
        {sells ? <WhatsApp v={v} path={path} className="s-topGo" /> : null}
      </div>
    </header>
  );
}

function Bottom({ v, path, live = true }: V & Way & { path: string }) {
  return (
    <footer className="s-foot">
      <div className="in">
        <nav id="pages" aria-label="All pages">
          {MENU.map((x) => <a key={x.href} href={trial(x.href, live)} aria-current={here(x.href, path)}>{x.word}</a>)}
          {ALSO.map((x) => <a key={x.href} href={trial(x.href, live)} aria-current={here(x.href, path)}>{x.word}</a>)}
        </nav>
        <address>
          <b>{v.name}</b>
          {v.address ? <span>{v.address}</span> : null}
          <p>
            <a href={v.phone.href}>{v.phone.text}</a>
            <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a>
          </p>
          <p>
            <a data-chat="" target="_blank" rel="noopener" href={withText(v.whatsapp, messageOf(path, v))}>Write on WhatsApp</a>
            {path === "/waitlist" ? null : <a href={trial("/waitlist", live)}>Ask for a call</a>}
            <a href={trial(POLICIES.href, live)} aria-current={here(POLICIES.href, path)}>{POLICIES.word}</a>
          </p>
        </address>
      </div>
    </footer>
  );
}

/**
 * bar    something else in the phone bar (the free page sells nothing: there it is the help line)
 * quiet  a page with one job of its own (log in, check a certificate, a policy): no phone bar and no green button; the menu stands in the top on a phone too
 * path   the address of the page: marks it in the menu, chooses its WhatsApp message and what comes next
 */
export function Frame({ v, path, bar, quiet = false, live = true, children }: V & Way & { path: string; bar?: React.ReactNode; quiet?: boolean; children: React.ReactNode }) {
  const next = nextOf(path);
  return (
    <>
      <a className="skip" href="#text">Go to the text</a>
      {v.announcement ? <p className="s-news">{v.announcement}</p> : null}
      <Top v={v} path={path} sells={!bar && !quiet} live={live} quiet={quiet} />
      <main id="text" tabIndex={-1}>{children}</main>
      {next ? (
        <nav className="s-next" aria-label="Go on">
          <a href={trial(next.href, live)}><span className="in"><small>Next: {next.word}</small><b>{next.ask}</b><Arrow /></span></a>
        </nav>
      ) : null}
      <Bottom v={v} path={path} live={live} />
      {quiet ? null : <nav className="s-bar" aria-label="Always here">
        {bar ?? (
          <>
            <WhatsApp v={v} path={path}><span className="s-long">Write on </span>WhatsApp</WhatsApp>
            <a className="btn btn-line" href="/fees" aria-current={here("/fees", path)}>Fees</a>
          </>
        )}
        <MenuButton className="btn btn-line" />
      </nav>}
      <Menu v={v} path={path} live={live} />
    </>
  );
}
