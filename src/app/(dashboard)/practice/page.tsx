import { readFlags } from "@/lib/flags";
import { requireSession } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import { computePracticeStates, type SurfaceState } from "@/lib/practice/practice-state";
import { lastPracticePlace } from "@/lib/practice/resume";
import { blockedList, loadMyBlocks, type BlocksRead } from "@/lib/access/blocks";
import { blockedBy } from "@/lib/access/features";
import { PracticeKeyboardNav } from "@/components/practice/keyboard-nav";
import { MAIN_TOOLS, MORE_TOOLS, PracticeHubView, THINK_TOOLS, shownTools } from "@/components/practice/practice-hub";
import { hubNewCases } from "@/lib/cases/hubs";
import { PracticeHubV2 } from "@/components/play/practice-hub-v2";
import { uiV2 } from "@/lib/ui/v2-server";

/**
 * /practice: clinical skills on real cases (plan section 8). The four main
 * skills first (Daily case, AI patient interview, MSE, Formulation), then the
 * smaller tools under two headings. Tools are gated by their feature flag:
 * "off" is hidden, "live" shows locked, "unlocked" opens. Medicines has its
 * own menu item next to Exam Prep.
 */
export default async function PracticeHubPage() {
  const supabase = await createClient();
  // The signed-in profile getSession already read for this request (no extra sign-in check).
  const [flags, user] = await Promise.all([readFlags(), requireSession()]);

  const [states, blocks] = user
    ? await Promise.all([computePracticeStates(supabase, user.id), loadMyBlocks(user.id)])
    : [{} as Record<string, SurfaceState>, { ready: true, blocked: [] } as BlocksRead];
  const blocked = blockedList(blocks);
  const isBlocked = (href: string) => Boolean(blockedBy(href, blocked));

  const main = shownTools(MAIN_TOOLS, flags, states, isBlocked);
  const think = shownTools(THINK_TOOLS, flags, states, isBlocked);
  const more = shownTools(MORE_TOOLS, flags, states, isBlocked);
  const open = [...main, ...think, ...more].filter((t) => !t.locked);

  // One quiet link back to the last practice tool used.
  const [resume, newCases] = await Promise.all([user ? lastPracticePlace(user.id, open.map((t) => ({ href: t.href, title: t.title }))) : null, hubNewCases(user?.id, "practice")]);

  const record = { passport: flags.skills_passport === "unlocked", record: flags.supervision === "unlocked" || flags.checkin === "unlocked" };
  if (await uiV2()) {
    return (
      <>
        <PracticeHubV2 main={main} think={think} more={more} resume={resume} newCases={newCases} record={record} />
        <PracticeKeyboardNav links={open.map((t) => ({ href: t.href, title: t.title }))} />
      </>
    );
  }

  return (
    <>
      <PracticeHubView
        main={main}
        think={think}
        more={more}
        resume={resume}
        newCases={newCases}
        record={{ passport: flags.skills_passport === "unlocked", record: flags.supervision === "unlocked" || flags.checkin === "unlocked" }}
      />
      <PracticeKeyboardNav links={open.map((t) => ({ href: t.href, title: t.title }))} />
    </>
  );
}
