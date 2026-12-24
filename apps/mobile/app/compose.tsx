import { AdminComposeScreen } from "@/admin/screens/compose";
import { CardPage } from "@/ds";

/** Slides up as a card (its own window on iPhone, see src/ds/windows.tsx). */
export default function Page() {
  return (
    <CardPage>
      <AdminComposeScreen />
    </CardPage>
  );
}
