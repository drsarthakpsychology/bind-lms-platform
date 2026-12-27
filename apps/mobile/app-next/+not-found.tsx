import { Empty, openTab, Screen } from "@/next/kit";

export default function NotFound() {
  return (
    <Screen title="Nothing here" back>
      <Empty title="This page moved" pose="think" button="Go to Today" onPress={() => openTab("/")}>
        The link is old, or the page has another name now.
      </Empty>
    </Screen>
  );
}
