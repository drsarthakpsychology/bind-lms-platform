import { CardPage } from "@/ds";
import { AskScreen } from "@/screens/doubts/ask";

/** Slides up as a card (its own window on iPhone, see src/ds/windows.tsx). */
export default function Page() {
  return (
    <CardPage>
      <AskScreen />
    </CardPage>
  );
}
