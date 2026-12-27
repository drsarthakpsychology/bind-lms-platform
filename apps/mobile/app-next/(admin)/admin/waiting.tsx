import { Queue } from "@/next/today/queue";

/** All that waits as a list, what is put off, and what is done today. ?tab=later or done, ?kind=paper only those. */
export default function Page() {
  return <Queue list />;
}
