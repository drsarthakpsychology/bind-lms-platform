import { CalmTool } from "@/components/free/calm-tools";
import { CrisisLine } from "@/components/free/free-shell";
import { SiteLook } from "@/components/free/look";
import look from "@/components/free/site.module.css";
import { TestRunner } from "@/components/free/test-runner";
import { JsonLd } from "@/components/seo/json-ld";
import { CALM_TOOLS, type CalmId } from "@/lib/free/calm";
import { NOW, SOON, WHO } from "@/lib/free/help";
import type { Instrument } from "@/lib/free/tests";
import { frontView, readFacts } from "@/lib/front/facts";
import { trial } from "@/lib/front/live";
import { breadcrumbNode } from "@/lib/seo/structured-data";
import { Frame } from "../frame";
import { HelpBar } from "../help-line";
import { Head, Part, Ticks } from "../parts";
import { FREE_CSS } from "../styles/free";
import { grows, SITE_CSS } from "../styles/site";

/**
 * The pages behind /free in the new look: a self-check, a calm exercise, the
 * guide who to see. They need React in the browser, so they are pages of the
 * app and not plain HTML (src/lib/front/html.ts); the frame, the parts and the
 * styles are the same. `live={false}`: the trial at /site/free/...
 */
type Live = { live: boolean };

/** The shared styles of the app take the line from every link; the website counts on it. */
const LINK = "a{text-decoration:underline}";
const CSS = grows(LINK + SITE_CSS + FREE_CSS).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "");
const viewNow = async () => frontView(await readFacts(), Date.now());

async function Page({ path, name, live, children }: Live & { path: string; name: string; children: React.ReactNode }) {
  return (
    <>
      <link rel="preload" href="/front/fonts/archivo.woff2" as="font" type="font/woff2" crossOrigin="" />
      {/* Without href and precedence on purpose: these styles are for the whole page and leave with it, so no page of the app ever wears them. */}
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <JsonLd nodes={[breadcrumbNode([{ name: "Free tools", path: "/free" }, { name, path }])]} />
      <Frame v={await viewNow()} path={path} live={live} bar={<HelpBar path={path} live={live} />}>
        {children}
      </Frame>
      <script async type="module" src="/front/nav.js" />
    </>
  );
}

const Back = ({ live, to = "/free", children }: Live & { to?: string; children: string }) => <a href={trial(to, live)}>{children}</a>;

/** Signs of being unwell get a plain dot, never a tick. */
const Signs = ({ items }: { items: readonly string[] }) => <ul className="p-dots">{items.map((x) => <li key={x}>{x}</li>)}</ul>;

export function FreeTest({ inst, live }: Live & { inst: Instrument }) {
  return (
    <Page path={`/free/tests/${inst.id}`} name={inst.name} live={live}>
      <Head path="" word={<Back live={live}>Free self-checks</Back>} title={inst.short} answer={inst.name} lead="Private: your answers never leave this device." />
      <div className="p-part p-tool">
        <div className="p-body">
          <SiteLook live={live}><TestRunner id={inst.id} /></SiteLook>
        </div>
      </div>
    </Page>
  );
}

export function FreeCalm({ id, live }: Live & { id: CalmId }) {
  const tool = CALM_TOOLS.find((t) => t.id === id)!;
  return (
    <Page path={`/free/calm/${id}`} name={tool.title} live={live}>
      <Head path="" word={<Back live={live} to="/free#calm">Calm exercises</Back>} title={tool.title} lead={tool.text} />
      <div className="p-part p-tool">
        <div className="p-body">
          <SiteLook live={live}><CalmTool id={id} /></SiteLook>
        </div>
      </div>
      <Part title="Why it works"><p>{tool.why}</p></Part>
      <Part title="More calm exercises">
        <ul className="p-tools">
          {CALM_TOOLS.filter((t) => t.id !== id).map((t) => (
            <li key={t.id}><a href={trial(`/free/calm/${t.id}`, live)}><b>{t.title}</b><em>Open</em></a></li>
          ))}
        </ul>
        <CrisisLine look={look} />
      </Part>
    </Page>
  );
}

export function FreeHelp({ live }: Live) {
  return (
    <Page path="/free/help" name="Who should you see?" live={live}>
      <Head path="" word={<Back live={live}>Free tools</Back>} title="Who should you see? A plain guide."
        lead="Psychologist, psychiatrist or counsellor: what each one does, when to go, and what to do if it can't wait." />
      {WHO.map((w) => (
        <Part key={w.title} title={w.title}>
          <p className="p-say">{w.tag}</p>
          <Ticks items={w.does} />
          <p><b>See one for:</b> {w.when}</p>
        </Part>
      ))}
      <Part title="Before you go">
        <p>
          Check a clinical psychologist&apos;s registration on the Rehabilitation Council of India (RCI) website. Many
          people start with whoever they can reach first; a good professional will refer you on if someone else fits
          better.
        </p>
      </Part>
      <Part title="Book an appointment soon if…"><Signs items={SOON} /></Part>
      <Part title="Get help today if…">
        <Signs items={NOW} />
        <CrisisLine look={look} />
        <div className={look.btnRow}>
          <a className="btn btn-blue" href={trial("/free#tests", live)}>Take a free self-check</a>
          <a className="btn btn-line" href={trial("/free#calm", live)}>Try a calm exercise</a>
        </div>
      </Part>
    </Page>
  );
}
