import { LoadingFrame } from "@/components/design-system/slow-state";

/** The blue sign of the result, still empty, in the place it will have. */
export default function VerifyLoading() {
  return (
    <LoadingFrame>
      <div className="min-h-dvh bg-white pt-14">
        <div className="h-36" style={{ background: "#2a37e8" }} />
      </div>
    </LoadingFrame>
  );
}
