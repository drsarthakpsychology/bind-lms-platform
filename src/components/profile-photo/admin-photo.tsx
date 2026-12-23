"use client";

import * as React from "react";
import { Camera, RotateCcw } from "lucide-react";
import { quietButton } from "@/components/ds/parts";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { usePhotoVersion } from "@/components/person/photo-index";
import { PersonPhoto } from "@/components/person/person-photo";
import { cn } from "@/lib/utils";
import { PhotoEditor } from "./photo-editor";
import { photoAct } from "./save";

/** Admin: a student's photo. A tap adds or changes it, or asks them for a clearer one. */
export function AdminPhoto({ id, name, canWrite }: { id: string; name: string; canWrite: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [asked, setAsked] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const has = usePhotoVersion(id) !== null;
  const photo = <PersonPhoto id={id} name={name} large className="size-14 type-body" />;
  if (!canWrite) return photo;
  const again = async () => {
    setBusy(true);
    const e = await photoAct(id, "again");
    setBusy(false);
    setError(e);
    setAsked(!e);
  };
  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-label={`${has ? "Change" : "Add"} photo of ${name}`} onClick={() => setOpen(true)} className="ds-press relative shrink-0 cursor-pointer rounded-full outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/60">
        {photo}
        <span aria-hidden className="absolute -right-1 -bottom-1 grid size-6 place-items-center rounded-full border border-foreground bg-card">
          <Camera className="size-3.5" />
        </span>
      </button>
      <MobileBottomSheet open={open} onOpenChange={setOpen} title={`Photo of ${name}`} className="mx-auto max-w-md">
        <div className="flex min-w-0 flex-col gap-5">
          {has ? (
            <div className="flex min-w-0 flex-col items-center gap-3">
              <PersonPhoto id={id} name={name} large className="size-40 type-h1" />
              <button type="button" className={cn(quietButton, "w-full")} onClick={() => void again()} disabled={busy || asked}>
                <RotateCcw aria-hidden /> {asked ? "Asked. They see it at their next visit" : "Ask for a clearer photo"}
              </button>
            </div>
          ) : null}
          {error ? (
            <p role="alert" className="type-small font-semibold text-destructive">
              {error}
            </p>
          ) : null}
          <PhotoEditor
            userId={id}
            own={false}
            onSaved={() => {
              setAsked(false);
              setOpen(false);
            }}
          />
        </div>
      </MobileBottomSheet>
    </>
  );
}
