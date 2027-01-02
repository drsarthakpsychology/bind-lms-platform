import { frontView, readFacts, type FrontView } from "@/lib/front/facts";
import { Frame } from "./frame";
import { PLAIN_CSS } from "./styles/plain";
import { grows, SITE_CSS } from "./styles/site";

/**
 * A page of the app in the look of the public website: log in, forgot
 * password, check a certificate, delete an account, policies, the app. They
 * need React or the app's own data, so they are no plain HTML
 * (src/lib/front/html.ts); frame, parts and styles are the same. `v` comes from
 * siteView(), so a page can also print the phone number.
 */
/** The shared styles of the app take the line from every link; the website counts on it. */
const CSS = grows("a{text-decoration:underline}" + SITE_CSS + PLAIN_CSS).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "");

export const siteView = async (): Promise<FrontView> => frontView(await readFacts(), Date.now());

export function PlainPage({ v, path, children }: { v: FrontView; /** Marks the page in the menu and chooses its WhatsApp message (./menu.ts). */ path: string; children: React.ReactNode }) {
  return (
    <>
      <link rel="preload" href="/front/fonts/archivo.woff2" as="font" type="font/woff2" crossOrigin="" />
      {/* Without href and precedence on purpose: these styles are for the whole page and leave with it, so no page of the app ever wears them. */}
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <Frame v={v} path={path} quiet>{children}</Frame>
      <script async type="module" src="/front/nav.js" />
    </>
  );
}
