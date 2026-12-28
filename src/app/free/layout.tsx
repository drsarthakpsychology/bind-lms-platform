import { FreeShell } from "@/components/free/free-shell";
import { FRONT_LIVE } from "@/lib/front/live";

/** On the new website every page brings its own frame (src/components/front/pages/free-tools.tsx). */
export default function FreeLayout({ children }: { children: React.ReactNode }) {
  return FRONT_LIVE ? children : <FreeShell>{children}</FreeShell>;
}
