import { Block, Empty, LoadError } from "@/app/(dashboard)/admin/_v2/kit";
import { decideCourseRequest, keepLetter, loadCourseRequests, loadLetter } from "@/lib/course-end/actions";
import { CourseRequestList } from "./admin-requests";

/**
 * The whole section, with its own data: put `<CourseRequestsSection />` under
 * Leave, OPD leave and Online on the Requests page (or on any admin page).
 * It checks the role itself.
 */
export async function CourseRequestsSection({ title }: { /** Another heading, where the page already has the section's name. */ title?: string }) {
  const res = await loadCourseRequests();
  if (!res.ok) return <LoadError what="letter, certificate and data requests" />;
  if (!res.data.ready) {
    return (
      <Block id="letters" title={title ?? "Letters, certificates, data"}>
        <Empty>Starts after the database update 2026_12_23_course_requests.sql is run.</Empty>
      </Block>
    );
  }
  return <CourseRequestList title={title} data={res.data} actions={{ decide: decideCourseRequest, letter: loadLetter, keep: keepLetter }} />;
}
