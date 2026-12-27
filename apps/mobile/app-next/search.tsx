import { useNextSide } from "@/next/frame/side";
import { StudentSearch } from "@/next/learn/search";
import { Find } from "@/next/today/find";

/** Search. Kavya finds people and everything he can do; a student finds what they learn, features and settings. */
export default function Page() {
  return useNextSide() === "admin" ? <Find /> : <StudentSearch />;
}
