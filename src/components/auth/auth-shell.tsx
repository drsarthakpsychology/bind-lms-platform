import { PlainPage, siteView } from "@/components/front/plain-page";
import { Head, Part } from "@/components/front/parts";

/**
 * Log in, forgot password and set a password, in the look of the public
 * website. `part`: the small title beside the form on a laptop. `after`: the
 * quiet ways on under it.
 */
export async function AuthShell({ path = "/login", title, subtitle, part, after, children }: { path?: string; title: string; subtitle: string; part: string; after?: React.ReactNode; children: React.ReactNode }) {
  return (
    <PlainPage v={await siteView()} path={path}>
      <Head path={path} word="VIBHA" title={title} answer={subtitle} />
      <Part title={part}>
        {children}
        {after}
      </Part>
    </PlainPage>
  );
}
