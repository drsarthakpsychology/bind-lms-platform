import { loadHomeWeek } from "../../../_clinic/bridge";
import { HomeWeekStrip } from "./home-week";

/** The week strip with this week read. Left out when the clinic is not set up or does not answer: the home never waits for it. */
export async function HomeWeekNow() {
  const r = await loadHomeWeek().catch(() => null);
  return r?.ok ? <HomeWeekStrip first={r.data} load={loadHomeWeek} /> : null;
}
