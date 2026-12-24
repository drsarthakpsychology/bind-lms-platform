import "server-only";
import { redirect } from "next/navigation";
import { medForSlug } from "./slug";

/**
 * The older medicine library (/tools/psychopharm) is closed: its medicines
 * moved to /practice/medicines in our own words, and its data is kept. An old
 * link lands on the same medicine in the main library, or on the list, for
 * admins too: they read what the students read.
 */
export async function studentsToMainLibrary(slug?: string): Promise<void> {
  const med = slug ? medForSlug(slug) : undefined;
  redirect(med ? `/practice/medicines/${med.id}` : "/practice/medicines");
}
