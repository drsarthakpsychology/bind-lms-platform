import { redirect } from "next/navigation";

import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import { AdminPage } from "../../_v2/kit";
import { CreateCourseForm } from "../create-course-form";
import { NewCourseSteps } from "./steps";

/**
 * New course, step 1 of 3: the name. Then the course opens with its first
 * lecture's form (step 2: title, week, video), and Publish (step 3) is at the
 * top of that page. Super Admin only.
 */
export default async function NewCoursePage() {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  if (!isSuperAdmin(me)) redirect("/admin/courses");
  return (
    <AdminPage title="New course" width="default" crumbs={[{ label: "Courses", href: "/admin/courses" }, { label: "New course" }]}>
      <NewCourseSteps at={1} />
      <div className="max-w-xl">
        <CreateCourseForm />
      </div>
    </AdminPage>
  );
}
