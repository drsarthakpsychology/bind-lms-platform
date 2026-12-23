import { redirect } from "next/navigation";
import { LEADERBOARD } from "@/lib/standing/boards";

/** An older board's address. There is one leaderboard now. */
export default function OldBoardPage() {
  redirect(LEADERBOARD.href);
}
