import { FreeShell } from "@/components/free/free-shell";
import { SiteMenu } from "@/components/front/site-menu";
import { FRONT_LIVE } from "@/lib/front/live";

export default function FreeLayout({ children }: { children: React.ReactNode }) {
  return <FreeShell menu={FRONT_LIVE ? <SiteMenu path="/free" sells={false} /> : undefined}>{children}</FreeShell>;
}
