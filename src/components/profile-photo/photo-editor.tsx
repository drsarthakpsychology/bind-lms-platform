"use client";

import * as React from "react";
import { Camera, Check, ImageUp, Loader2, Minus, Plus, RotateCcw } from "lucide-react";
import { primaryButton, quietButton, textButton } from "@/components/ds/parts";
import { AskPermission } from "@/components/permissions/ask-permission";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { clamp, MAX_ZOOM, sizeOf, sourceSquare, START, type Crop } from "./crop";
import { savePhotoOf } from "./save";

type Shot = { url: string; w: number; h: number };
const OUT = 640;

function readShot(blob: Blob): Promise<Shot> {
  return new Promise((ok, bad) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => ok({ url, w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      bad(new Error("unreadable"));
    };
    img.src = url;
  });
}

/** The part inside the frame, drawn again as a small new picture (nothing hidden in the original goes along). */
async function cut(shot: Shot, crop: Crop): Promise<Blob | null> {
  const img = new Image();
  img.src = shot.url;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = OUT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const s = sourceSquare(crop, shot.w, shot.h);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, OUT, OUT);
  ctx.drawImage(img, s.sx, s.sy, s.side, s.side, 0, 0, OUT, OUT);
  return new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.85));
}

/** Take or choose a photo, place it in the circle, save. Used by the student's own step, Settings and the admin. */
export function PhotoEditor({ userId, own = true, onSaved, onFailed }: { userId: string; own?: boolean; onSaved: () => void; /** A real failure happened (weak internet or our side). */ onFailed?: () => void }) {
  const [shot, setShot] = React.useState<Shot | null>(null);
  const [crop, setCrop] = React.useState<Crop>(START);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [webcam, setWebcam] = React.useState(false);
  const chooser = React.useRef<HTMLInputElement>(null);
  const taker = React.useRef<HTMLInputElement>(null);

  // Free the last picture's memory when it changes or the editor closes.
  React.useEffect(() => (shot ? () => URL.revokeObjectURL(shot.url) : undefined), [shot]);

  const open = async (file: Blob | null | undefined) => {
    if (!file) return;
    setError(null);
    try {
      setShot(await readShot(file));
      setCrop(START);
      setWebcam(false);
    } catch {
      setError("That file could not be opened as a photo. Try another one.");
    }
  };
  const picked = (e: React.ChangeEvent<HTMLInputElement>) => {
    void open(e.target.files?.[0]);
    // The same file can be picked again after "Choose another".
    e.target.value = "";
  };
  // A phone opens its own camera app from the file button (no browser question). A computer uses its webcam.
  const take = () => (window.matchMedia("(pointer: coarse)").matches ? taker.current?.click() : setWebcam(true));

  const save = async () => {
    if (!shot || busy) return;
    setBusy(true);
    setError(null);
    const blob = await cut(shot, crop).catch(() => null);
    if (!blob) {
      setBusy(false);
      return setError("That photo could not be prepared. Try another one.");
    }
    const r = await savePhotoOf(userId, blob);
    setBusy(false);
    if (r.ok) {
      haptic("success");
      return onSaved();
    }
    haptic("warning");
    setError(r.error);
    if (r.later) onFailed?.();
  };

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <input ref={chooser} type="file" accept="image/*" className="hidden" onChange={picked} data-testid="photo-choose" />
      <input ref={taker} type="file" accept="image/*" capture="user" className="hidden" onChange={picked} data-testid="photo-take" />
      {shot ? (
        <>
          <Frame shot={shot} crop={crop} onCrop={setCrop} locked={busy} />
          {error ? <Problem>{error}</Problem> : null}
          <button type="button" className={cn(primaryButton, "w-full")} onClick={() => void save()} disabled={busy}>
            {busy ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : error ? <RotateCcw aria-hidden /> : <Check aria-hidden />}
            {busy ? "Saving" : error ? "Try again" : "Save photo"}
          </button>
          <button type="button" className={cn(quietButton, "w-full")} onClick={() => setShot(null)} disabled={busy}>
            Use a different photo
          </button>
        </>
      ) : webcam ? (
        <Webcam onShot={(b) => void open(b)} onBack={() => setWebcam(false)} />
      ) : (
        <>
          <Tips own={own} />
          {error ? <Problem>{error}</Problem> : null}
          <button type="button" className={cn(primaryButton, "w-full")} onClick={take}>
            <Camera aria-hidden /> Take a photo
          </button>
          <button type="button" className={cn(quietButton, "min-h-[3.25rem] w-full")} onClick={() => chooser.current?.click()}>
            <ImageUp aria-hidden /> Choose a photo
          </button>
        </>
      )}
    </div>
  );
}

function Problem({ children }: { children: string }) {
  return (
    <p role="alert" className="type-small font-semibold text-destructive">
      {children}
    </p>
  );
}

function Tips({ own }: { own: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-5 border-y border-[var(--ds-hairline)] py-5">
      {/* A face in good light, in the middle of the circle: what the photo should look like. */}
      <svg viewBox="0 0 96 96" aria-hidden className="size-24 shrink-0">
        <circle cx="48" cy="48" r="46" className="fill-primary stroke-foreground" strokeWidth="2" />
        <path d="M17 82c4-16 16-23 31-23s27 7 31 23A46 46 0 0 1 17 82Z" className="fill-brand stroke-foreground" strokeWidth="2" />
        <circle cx="48" cy="40" r="19" className="fill-card stroke-foreground" strokeWidth="2" />
        <path d="M41 38v2M55 38v2M41 47c4 4 10 4 14 0" className="fill-none stroke-foreground" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <ul className="flex min-w-0 list-none flex-col gap-1.5 type-small text-foreground">
        <li>{own ? "Just you, looking at the camera" : "Only the student, facing the camera"}</li>
        <li>Light on the face, not behind it</li>
        <li>No sunglasses, mask or filter</li>
      </ul>
    </div>
  );
}

/** The round frame: drag to move, slide or scroll to zoom; arrow keys and + - do the same. */
function Frame({ shot, crop, onCrop, locked }: { shot: Shot; crop: Crop; onCrop: (c: Crop) => void; locked: boolean }) {
  const box = React.useRef<HTMLDivElement>(null);
  const from = React.useRef<{ id: number; px: number; py: number; at: Crop } | null>(null);
  const set = (c: Crop) => !locked && onCrop(clamp(c, shot.w, shot.h));
  const s = sizeOf(shot.w, shot.h, crop.zoom);
  const key = (e: React.KeyboardEvent) => {
    const step = 0.04;
    const to: Record<string, Crop> = {
      ArrowLeft: { ...crop, x: crop.x - step },
      ArrowRight: { ...crop, x: crop.x + step },
      ArrowUp: { ...crop, y: crop.y - step },
      ArrowDown: { ...crop, y: crop.y + step },
      "+": { ...crop, zoom: crop.zoom + 0.2 },
      "=": { ...crop, zoom: crop.zoom + 0.2 },
      "-": { ...crop, zoom: crop.zoom - 0.2 },
    };
    if (!to[e.key]) return;
    e.preventDefault();
    set(to[e.key]);
  };
  return (
    <div className="flex min-w-0 flex-col items-center gap-4">
      <div
        ref={box}
        role="group"
        tabIndex={0}
        aria-label="Your photo. Use the arrow keys to move it, plus and minus to zoom."
        onKeyDown={key}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          from.current = { id: e.pointerId, px: e.clientX, py: e.clientY, at: crop };
        }}
        onPointerMove={(e) => {
          const f = from.current;
          const side = box.current?.clientWidth;
          if (!f || f.id !== e.pointerId || !side) return;
          set({ ...f.at, x: f.at.x + (e.clientX - f.px) / side, y: f.at.y + (e.clientY - f.py) / side });
        }}
        onPointerUp={() => (from.current = null)}
        onPointerCancel={() => (from.current = null)}
        className="relative aspect-square w-full max-w-72 cursor-grab touch-none overflow-hidden rounded-full border-2 border-foreground bg-secondary outline-hidden select-none focus-visible:ring-[3px] focus-visible:ring-ring/60 active:cursor-grabbing"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- a picture still on this device */}
        <img
          src={shot.url}
          alt=""
          draggable={false}
          className="pointer-events-none absolute top-1/2 left-1/2 max-w-none"
          style={{ width: `${s.w * 100}%`, height: `${s.h * 100}%`, transform: `translate(calc(-50% + ${(crop.x / s.w) * 100}%), calc(-50% + ${(crop.y / s.h) * 100}%))` }}
        />
      </div>
      <div className="flex w-full max-w-72 items-center gap-1">
        <button type="button" className={textButton} aria-label="Zoom out" onClick={() => set({ ...crop, zoom: crop.zoom - 0.25 })}>
          <Minus aria-hidden />
        </button>
        <input type="range" min={1} max={MAX_ZOOM} step={0.01} value={crop.zoom} disabled={locked} onChange={(e) => set({ ...crop, zoom: Number(e.target.value) })} aria-label="Zoom" className="h-11 min-w-0 flex-1 accent-brand dark:accent-primary" />
        <button type="button" className={textButton} aria-label="Zoom in" onClick={() => set({ ...crop, zoom: crop.zoom + 0.25 })}>
          <Plus aria-hidden />
        </button>
      </div>
      <p className="type-small text-muted-foreground">Drag to put your face in the middle.</p>
    </div>
  );
}

/** A computer's camera. Asked for only after the line that says why. */
function Webcam({ onShot, onBack }: { onShot: (b: Blob | null) => void; onBack: () => void }) {
  const video = React.useRef<HTMLVideoElement>(null);
  const [stream, setStream] = React.useState<MediaStream | null>(null);
  React.useEffect(() => {
    if (!stream) return;
    if (video.current) {
      video.current.srcObject = stream;
      void video.current.play().catch(() => undefined);
    }
    return () => stream.getTracks().forEach((t) => t.stop());
  }, [stream]);
  const snap = () => {
    const v = video.current;
    if (!v?.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d")?.drawImage(v, 0, 0);
    c.toBlob(onShot, "image/jpeg", 0.92);
  };
  return (
    <div className="flex min-w-0 flex-col gap-4">
      {stream ? (
        <>
          <video ref={video} muted playsInline aria-label="Camera" className="mx-auto aspect-square w-full max-w-72 -scale-x-100 rounded-full border-2 border-foreground bg-secondary object-cover" />
          <button type="button" className={cn(primaryButton, "w-full")} onClick={snap}>
            <Camera aria-hidden /> Take the photo
          </button>
        </>
      ) : (
        <AskPermission kind="camera" why="The camera opens to take your profile photo. Nothing is kept until you press Save." instead="You can choose a photo from this device." onStream={setStream} />
      )}
      <button type="button" className={cn(quietButton, "w-full")} onClick={onBack}>
        Choose a photo
      </button>
    </div>
  );
}
