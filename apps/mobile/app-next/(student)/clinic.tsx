import { ClinicHome } from "@/next/clinic/home";
import { AfterStart } from "@/next/frame/first-day";

/** Clinic: the whole internship in one place. */
export default function Page() {
  return (
    <AfterStart title="Clinic">
      <ClinicHome />
    </AfterStart>
  );
}
