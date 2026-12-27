import { useNextSide } from "@/next/frame/side";
import { ThisPhone as ForKavya } from "@/next/settings/phone";
import { SettingsPage as ForStudent } from "@/next/me/settings";

/** One address, two sides: Kavya and a student each see their own page. */
export default function Page() {
  return useNextSide() === "admin" ? <ForKavya /> : <ForStudent />;
}
