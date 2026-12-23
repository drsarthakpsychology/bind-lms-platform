import Link from "next/link";

/** "3 emails waiting." with the way to the one Send waiting emails button (Messages, Waiting). */
export function WaitingLink({ waiting, what = "email" }: { waiting: number; what?: string }) {
  if (waiting < 1) return null;
  return (
    <p className="type-small">
      <span className="font-semibold type-num">{waiting}</span> {what}
      {waiting === 1 ? "" : "s"} waiting.{" "}
      <Link href="/admin/emails?folder=waiting" className="font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:underline">
        Open waiting emails
      </Link>
    </p>
  );
}
