import Link from "next/link";

import type { ClinicTeamUpdate } from "@/lib/app-api/contract";
import { teamPageAction } from "@/lib/clinic/team-update-actions";

/**
 * The "Updates" block for Today.
 *
 *   <TeamUpdatesBlock />                 server component; loads by itself,
 *                                        shows nothing when there is no update
 *   <UpdatesBlock updates={updates} />   the same look with data you have
 *
 * One tile, the whole of it a link to My team (/team).
 */
export function UpdatesBlock({ updates }: { updates: readonly ClinicTeamUpdate[] }) {
  if (!updates.length) return null;
  return (
    <Link href="/team" className="flex min-w-0 flex-col gap-2 rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] bg-card px-4 py-3 outline-hidden ds-press hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring">
      <h2 className="type-h3">Updates</h2>
      <ul className="flex min-w-0 flex-col gap-2">
        {updates.slice(0, 2).map((u) => (
          <li key={u.id} className="min-w-0">
            <p className="line-clamp-2 type-body [overflow-wrap:anywhere]">{u.text}</p>
            <p className="type-small text-muted-foreground">{u.authorName ?? "Your lead"}</p>
          </li>
        ))}
      </ul>
    </Link>
  );
}

export async function TeamUpdatesBlock() {
  const r = await teamPageAction().catch(() => null);
  return r?.ok ? <UpdatesBlock updates={r.data.updates} /> : null;
}
