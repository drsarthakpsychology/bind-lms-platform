import { Learn } from "@/next/learn/learn";
import { AfterStart } from "@/next/frame/first-day";

/** Learn. Lectures, subjects, medicines, doubts. */
export default function Page() {
  return (
    <AfterStart title="Learn">
      <Learn />
    </AfterStart>
  );
}
