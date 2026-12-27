import { Lectures } from "@/next/learn/lectures";
import { AfterStart } from "@/next/frame/first-day";

/** Lectures of an account that has only lectures. */
export default function Page() {
  return (
    <AfterStart title="Lectures">
      <Lectures tab />
    </AfterStart>
  );
}
