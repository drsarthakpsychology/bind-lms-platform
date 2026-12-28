import { CRISIS } from "@/components/free/crisis";
import { trial } from "@/lib/front/live";

/** The phone bar of the free pages: the help line, nothing is sold. */
export const HelpBar = ({ path, live = true }: { path: string; live?: boolean }) => (
  <>
    <a className="btn btn-lime" href={CRISIS.href}>Call {CRISIS.number}</a>
    <a className="btn btn-line" href={trial("/free/help", live)} aria-current={path === "/free/help" ? "page" : undefined}>Who to see</a>
  </>
);
