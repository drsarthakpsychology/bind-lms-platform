"use client";

import * as React from "react";
import { Camera } from "lucide-react";
import { quietButton } from "@/components/ds/parts";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { PersonPhoto } from "@/components/person/person-photo";
import { PhotoEditor } from "./photo-editor";

/** Settings: the student's own photo, and the way to change it. */
export function MyPhoto({ id, name }: { id: string; name: string | null }) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="flex min-w-0 items-center gap-4">
      <PersonPhoto id={id} name={name} large className="size-16 type-h3" />
      <button type="button" className={quietButton} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <Camera aria-hidden /> Change photo
      </button>
      <MobileBottomSheet open={open} onOpenChange={setOpen} title="Your photo" className="mx-auto max-w-md">
        <PhotoEditor userId={id} onSaved={() => setOpen(false)} />
      </MobileBottomSheet>
    </div>
  );
}
