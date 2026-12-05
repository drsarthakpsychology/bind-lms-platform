import { createClient } from "@/lib/supabase/server";
import { Reveal } from "@/components/motion/reveal";
import { JournalView } from "./journal-view";
import { requireFeature } from "@/lib/flags";
import { PageHeader } from "@/components/design-system/page-header";
import { PageFrame } from "@/components/ds";
import { requireSession } from "@/lib/auth/guards";
import { uiV2Role } from "@/lib/ui/v2-server";

export const dynamic = "force-dynamic";

/**
 * /reflect: Reflective Journal (Part 6.10).
 * OWNER-ONLY RLS. No admin read path. Per-entry sharing, revocable.
 * The weekly Check-in now lives at /record.
 */
export default async function ReflectPage() {
  await requireFeature("journal");
  const supabase = await createClient();
  // The signed-in profile getSession already read for this request (no extra sign-in check).
  const user = await requireSession();
  if (!user) return null;

  const [{ data: entries }, { data: shares }] = await Promise.all([
    supabase
      .from("journal_entries")
      .select("id, content, mood_tag, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50),
    // Live shares, so a share made before a reload can still be revoked.
    supabase.from("journal_shares").select("id, entry_id").eq("shared_by", user.id).is("revoked_at", null),
  ]);
  const initialShares: Record<string, string> = {};
  for (const sh of shares ?? []) initialShares[String(sh.entry_id)] = String(sh.id);

  if (await uiV2Role((await requireSession())?.role)) {
    return (
      <PageFrame title="Journal" lead="Private to you unless you share an entry.">
        <JournalView
          v2
          userId={user.id}
          initialShares={initialShares}
          initialEntries={(entries ?? []).map((e) => ({
            id: e.id,
            content: String(e.content),
            moodTag: (e.mood_tag as string | null) ?? undefined,
            createdAt: e.created_at,
          }))}
        />
      </PageFrame>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Reveal delay={0.05}>
        <PageHeader title="Your journal" description="Private to you unless you share an entry." className="pb-0" />
      </Reveal>

      <Reveal delay={0.15} className="mt-6">
        <JournalView
          userId={user.id}
          initialShares={initialShares}
          initialEntries={(entries ?? []).map((e) => ({
            id: e.id,
            content: String(e.content),
            moodTag: (e.mood_tag as string | null) ?? undefined,
            createdAt: e.created_at,
          }))}
        />
      </Reveal>
    </div>
  );
}
