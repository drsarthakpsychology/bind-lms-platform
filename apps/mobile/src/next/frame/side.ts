import { useViewingAsStudent } from "@/admin/viewing";
import { useSession } from "@/auth";

/** Whose page an address shared by both sides shows: Kavya's, or a student's (also while he looks as a student). */
export function useNextSide(): "admin" | "student" {
  const viewing = useViewingAsStudent();
  const role = useSession((s) => s.me?.role);
  return !viewing && (role === "admin" || role === "view_admin") ? "admin" : "student";
}
