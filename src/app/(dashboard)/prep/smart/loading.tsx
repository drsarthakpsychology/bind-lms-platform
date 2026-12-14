import { QuestionLoading } from "@/components/ds/loading";

/** Smart practice while it loads: its title, then one question at a time. */
export default function Loading() {
  return <QuestionLoading title="Smart practice" />;
}
