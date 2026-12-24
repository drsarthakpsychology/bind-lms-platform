"use client";

import * as React from "react";
import { quietButton } from "@/components/ds/parts";
import { cn } from "@/lib/utils";
import { AskPermission } from "./ask-permission";
import { TurnOn } from "./turn-on";
import { useWebPermission } from "./use-permission";

/** A voice screen opens only once the microphone is allowed; typing is always one press away. */
export function MicFirst({ onType, children }: { onType: () => void; children: React.ReactNode }) {
  const [state] = useWebPermission("microphone");
  const [allowed, setAllowed] = React.useState(false);
  if (allowed || state === "on") return <>{children}</>;
  return (
    <div className="mx-auto flex w-full max-w-md min-w-0 flex-col gap-4 px-5 py-10">
      <AskPermission kind="microphone" why="So the patient can hear you. It listens only while this conversation is open." instead="You can type to the patient." onAllowed={() => setAllowed(true)} />
      <button type="button" className={cn(quietButton, "w-full")} onClick={onType}>
        Type instead
      </button>
    </div>
  );
}

/** The line beside a "speak" button: what the browser is about to ask, or how to turn the microphone on. */
export function MicNote() {
  const [state] = useWebPermission("microphone");
  if (state !== "ask" && state !== "off") return null;
  return <p className="type-caption text-muted-foreground">{state === "off" ? <>The microphone is off for VIBHA. <TurnOn kind="microphone" /> Or type your answer.</> : "The microphone listens only while you speak. If you say no, type your answer."}</p>;
}
