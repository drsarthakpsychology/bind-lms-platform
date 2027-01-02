import { listJournal } from "@/lib/journal/server";
import { createClient } from "@/lib/supabase/server";
import { Reveal } from "@/components/motion/reveal";
import { JournalView } from "./journal-view";
import { requireFeature } from "@/lib/flags";
import { PageHeader } from "@/components/design-system/page-header";
import { PageFrame } from "@/components/ds";
import { requireSession } from "@/lib/auth/guards";
import { uiV2Role } from "@/lib/ui/v2-server";
import { isSupportVisit, JOURNAL_PRIVATE } from "@/lib/auth/support-visit";

export const dynamic = "force-dynamic";

/**
 * /reflect: Reflective Journal (Part 6.10).
 * OWNER-ONLY RLS. No admin read path, and no sharing. The same
 * entries are in the app.
 * The weekly Check-in now lives at /record.
 */
export default async function ReflectPage() {
  await requireFeature("journal");
  const supabase = await createClient();
  // The signed-in profile getSession already read for this request (no extra sign-in check).
  const user = await requireSession();
  if (!user) return null;

  // A support visit: nothing is read.
  if (await isSupportVisit()) {
    return (
      <PageFrame title="Journal" width="reading" back={{ href: "/me", label: "Me" }}>
        <p className="max-w-[60ch] type-body">{JOURNAL_PRIVATE}</p>
      </PageFrame>
    );
  }

  const read = await listJournal(supabase, user.id);
  const loadFailed = read === null;
  const entries = (read ?? []).map((e) => ({ ...e, moodTag: e.moodTag ?? undefined }));

  if (await uiV2Role((await requireSession())?.role)) {
    return (
      <PageFrame title="Journal" width="reading" back={{ href: "/me", label: "Me" }} lead="Private to you. No teacher or admin sees it.">
        <JournalView
          v2
          key={loadFailed ? "failed" : "read"}
          loadFailed={loadFailed}
          userId={user.id}
          initialEntries={entries}
        />
      </PageFrame>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Reveal delay={0.05}>
        <PageHeader title="Your journal" description="Private to you. No teacher or admin sees it." className="pb-0" />
      </Reveal>

      <Reveal delay={0.15} className="mt-6">
        <JournalView
          key={loadFailed ? "failed" : "read"}
          loadFailed={loadFailed}
          userId={user.id}
          initialEntries={entries}
        />
      </Reveal>
    </div>
  );
}
