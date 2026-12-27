import type { Board, BoardPerson } from "../api/practise";

/** The leaderboard of the preview, by the new rule. Everybody here is made up. Mock builds only. */
let hidden = false;
export function hide(on: boolean): void {
  hidden = on;
}
const p = (place: number | null, name: string, points: number, more: Partial<BoardPerson> = {}): BoardPerson => ({ place, name, points, ...more });
export function board(): Board {
  const parts = [
    { key: "right", title: "Right answers", line: "Hard ones give more. Each question counts once a week.", points: 31, max: 50 },
    { key: "fixed", title: "Mistakes fixed", line: "A question you missed before, right this time.", points: 15, max: 25 },
    { key: "helping", title: "Helping with doubts", line: "An answer that helped somebody.", points: 5, max: 25 },
  ];
  return {
    weekLine: "New week in 2 days",
    batch: "Cohort 2",
    me: { week: 51, max: 100, allTime: 612, place: 6, line: "3 points to the next place", parts, hidden, canHide: true },
    notes: ["Every week starts at zero on Monday.", "Attendance and patients never give points."],
    top: [p(1, "Kabir", 88), p(2, "Ananya", 81), p(3, "Venkata Subrahmanyam", 77)],
    near: [p(5, "Meera", 54), p(6, "Riya", 51, { me: true }), p(7, "Arjun", 48)],
    improved: {
      rows: [p(1, "Isha", 62, { note: "Up 34" }), p(2, "Riya", 51, { me: true, note: "Up 22" }), p(3, "Dev", 45, { note: "Up 19" })],
      line: "Everybody starts from their own usual week.",
      empty: "Nobody has passed their usual week yet. It is early.",
    },
    all: { top: [p(1, "Ananya", 934), p(2, "Kabir", 902), p(3, "Tanvi", 845)], near: [p(8, "Dev", 630), p(9, "Riya", 612, { me: true }), p(10, "Isha", 598)], line: "Every week added up" },
    last: ["Tanvi", "Kabir", "Meera"],
    empty: "The board fills up as your batch practises this week.",
  };
}
