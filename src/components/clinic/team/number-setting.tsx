import { teamPageAction, teamShareAction } from "@/lib/clinic/team-update-actions";
import { ShareNumber } from "./share-number";

/** Settings: the same yes or no as on My team. Nothing for someone with no batch, or before the database step. */
export async function TeamNumberSetting() {
  const r = await teamPageAction().catch(() => null);
  if (!r?.ok || !r.data.updatesReady || !r.data.cohortId) return null;
  return <ShareNumber share={r.data.share} hasNumber={r.data.hasNumber} save={teamShareAction} />;
}
