/**
 * Where "Lectures" opens. With exactly one course (the usual case) the tab
 * goes straight to that course, so there is no extra trip through /courses
 * and its redirect. With none or several it opens the list.
 */
export function lecturesHrefFor(courses: readonly { id: string }[]): string {
  return courses.length === 1 ? `/courses/${encodeURIComponent(courses[0].id)}` : "/courses";
}
