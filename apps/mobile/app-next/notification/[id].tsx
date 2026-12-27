import { useNextSide } from "@/next/frame/side";
import { OneNotice as ForKavya } from "@/next/today/notices";
import { OneNotice as ForStudent } from "@/next/day/notices";

/** One address, two sides: Kavya and a student each see their own page. */
export default function Page() {
  return useNextSide() === "admin" ? <ForKavya /> : <ForStudent />;
}
