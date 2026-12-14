import { GameListLoading } from "@/components/ds/loading";

/** The Testing Lab while it loads: the frame's head and the tools as rows. Each tool has its own loading file. */
export default function TestingLoading() {
  return <GameListLoading title="Testing Lab" rows={6} />;
}
