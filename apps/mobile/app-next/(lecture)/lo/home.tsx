import { AfterStart } from "@/next/frame/first-day";
import { LoHome } from "@/next/me/lectures-only";

/** Today of an account that has only lectures. */
export default function Page() {
  return (
    <AfterStart title="Today">
      <LoHome />
    </AfterStart>
  );
}
