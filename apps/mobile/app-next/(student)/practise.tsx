import { PractiseHome } from "@/next/practise/home";
import { AfterStart } from "@/next/frame/first-day";

/** Practise: the best next thing, five games, the board, exam practice. */
export default function Page() {
  return (
    <AfterStart title="Practise">
      <PractiseHome />
    </AfterStart>
  );
}
