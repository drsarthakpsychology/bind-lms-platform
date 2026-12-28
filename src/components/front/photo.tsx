import { hasMiddle, photoBase, PHOTOS, shows, type PhotoId } from "./photos";

/**
 * One picture, or nothing when it may not be shown (./photos.ts).
 * sizes    how wide the picture itself is drawn (not its frame, when it is cropped)
 * first    on the first screen: loaded at once
 * caption  what happens, never who it is and never what somebody thinks
 */
export function Photo({ id, sizes, first, caption, className = "", alt }: { id: PhotoId; sizes: string; first?: boolean; caption?: string; className?: string; alt?: string }) {
  if (!shows(id)) return null;
  const p = PHOTOS[id];
  const at = photoBase();
  return (
    <figure className={`p-photo ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- plain HTML page, and the files are made in two or three sizes */}
      <img
        src={`${at}/${id}-s.webp`} srcSet={`${at}/${id}-s.webp ${p.small ?? 800}w,${hasMiddle(id) ? ` ${at}/${id}-m.webp ${p.mid}w,` : ""} ${at}/${id}-l.webp ${p.size[0]}w`} sizes={sizes}
        width={p.size[0]} height={p.size[1]} alt={alt ?? p.alt} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} decoding="async"
        style={{ "--up": p.up, "--wide": p.wide } as React.CSSProperties}
      />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
