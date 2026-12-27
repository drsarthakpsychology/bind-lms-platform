import { FRONT_LIVE } from "@/lib/front/live";
import { frontView, readFacts } from "@/lib/front/facts";
import { Menu, MenuButton } from "./frame";
import { FONTS, grows, MENU_CSS, TOKENS } from "./styles/site";

const factsNow = async () => frontView(await readFacts(), Date.now());

/** The colours and letters of the new website, only inside the menu: the page around it keeps its own. */
const CSS = grows(`${FONTS}.s-scope{${TOKENS}}
.s-scope .s-menu{font:400 17px/1.5 var(--text);-webkit-font-smoothing:antialiased;text-align:left;letter-spacing:0;text-transform:none}
.s-scope>.s-menuGo{display:inline-flex;align-items:center;min-height:48px;padding:0 12px;font:650 17px/1 var(--text);color:inherit;white-space:nowrap}
.s-scope .s-menu :focus-visible{outline:3px solid var(--blue);outline-offset:3px}
.s-scope .s-also a,.s-scope .q>div a{text-decoration:underline;text-underline-offset:3px}
${MENU_CSS}`);

/**
 * The menu of the new website on the pages that belong to the app: policies,
 * free self-checks, the request form. The same menu, search and script as on
 * the new pages (./frame.tsx, public/front/nav.js). Nothing until the new
 * website is on (FRONT_LIVE).
 */
export async function SiteMenu({ path = "", live = FRONT_LIVE }: { path?: string; live?: boolean }) {
  if (!live) return null;
  const v = await factsNow();
  return (
    <div className="s-scope print:hidden">
      <style href="vibha-site-menu" precedence="medium">{CSS}</style>
      <MenuButton />
      <Menu v={v} path={path} />
      <script async type="module" src="/front/nav.js" />
    </div>
  );
}
