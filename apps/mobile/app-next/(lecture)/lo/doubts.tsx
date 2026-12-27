import { Doubts } from "@/next/learn/doubts";
import { AfterStart } from "@/next/frame/first-day";

/** Doubts of an account that has only lectures. */
export default function Page() {
  return (
    <AfterStart title="Doubts">
      <Doubts tab />
    </AfterStart>
  );
}
