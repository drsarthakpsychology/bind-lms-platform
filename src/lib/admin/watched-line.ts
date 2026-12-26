/** Words about who watched a lecture, for the server's guard and the warning on the screen. */
export const studentsHave = (n: number) => (n === 1 ? "1 student has" : `${n} students have`);

/** The warning before a lecture is deleted: who watched it, and that this record goes too. */
export function watchedLine(n: number): string {
  return n === 0 ? "No student has watched it." : `${studentsHave(n)} watched it. The record that they watched it is deleted too.`;
}
