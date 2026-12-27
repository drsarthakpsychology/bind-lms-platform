import { FRONT_LIVE } from "@/lib/front/live";
import { frontView, readFacts } from "@/lib/front/facts";
import { Menu, MenuButton } from "./nav";
import { NAV_CSS } from "./styles/nav";
import { BUTTONS, COLOURS, CROSS, FONTS, UNSEEN } from "./styles/shell";

const factsNow = async () => frontView(await readFacts(), Date.now());

/** The colours and letters of the new website, only inside the menu: the page around it keeps its own. */
const CSS = `${FONTS}.n-scope{${COLOURS}}@media(min-width:700px){.n-scope{--gut:40px}}
.n-scope .n-full{font:400 17px/1.45 var(--text);-webkit-font-smoothing:antialiased;text-align:left;letter-spacing:0;text-transform:none}
.n-scope .n-menu{font-family:var(--text);color:inherit;white-space:nowrap}
.n-scope .n-full :focus-visible{outline:3px solid var(--blue);outline-offset:3px;border-radius:10px}
.n-scope .n-low a,.n-scope .n-q>div a{text-decoration:underline}
${UNSEEN}${BUTTONS}${CROSS}${NAV_CSS}`;

/**
 * The menu of the new website on the pages that belong to the app: policies,
 * free self-checks, the request form. The same menu, search and script as on
 * the new pages (./nav.tsx, public/front/nav.js). Nothing until the new
 * website is on (FRONT_LIVE).
 */
export async function SiteMenu({ path = "", sells = true, live = FRONT_LIVE }: { path?: string; sells?: boolean; live?: boolean }) {
  if (!live) return null;
  const v = await factsNow();
  return (
    <div className="n-scope print:hidden">
      <style href="vibha-site-menu" precedence="medium">{CSS}</style>
      <MenuButton />
      <Menu v={v} path={path} sells={sells} />
      <script async type="module" src="/front/nav.js" />
    </div>
  );
}
