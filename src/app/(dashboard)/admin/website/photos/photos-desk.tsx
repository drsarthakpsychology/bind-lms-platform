"use client";

import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";

import type { Res } from "@/components/clinic/result";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { chipClass, chipRow } from "@/components/ds/parts";
import { PRIVATE_BUCKET, ZIP_MAX, type SitePhoto, type SitePhotosAdmin, type ZipSaid } from "@/lib/site-photos/rules";
import { createClient } from "@/lib/supabase/client";
import { Block, Empty, More, Notice, Status, btn } from "../../_v2/kit";

export type PhotosActions = {
  prepare: (size: number) => Promise<Res<{ path: string; token: string }>>;
  unpack: (path: string) => Promise<Res<{ said: ZipSaid; now: SitePhotosAdmin }>>;
  hide: (b: { id: string; person?: string }) => Promise<Res<{ count: number; now: SitePhotosAdmin }>>;
  show: (b: { id: string; person?: string; hiddenAt: string }) => Promise<Res<{ count: number; now: SitePhotosAdmin }>>;
  finish: () => Promise<Res<SitePhotosAdmin>>;
};
const LOST = { ok: false as const, error: "Could not reach the server. Try again." };
const pictures = (n: number) => `${n} ${n === 1 ? "picture" : "pictures"}`;
/** The pages with many pictures; the others stand together. */
const PLACES = ["Home", "In class", "Doctors"];
const OTHER = "Other pages";
const NOWHERE = "On no page";
const groupsOf = (p: SitePhoto) => {
  if (!p.on.length) return [NOWHERE];
  const own = PLACES.filter((x) => p.on.includes(x));
  return p.on.some((x) => !PLACES.includes(x)) ? [...own, OTHER] : own;
};
const are = (n: number) => `${pictures(n)} ${n === 1 ? "is" : "are"}`;

export function PhotosDesk({ data: first, actions }: { data: SitePhotosAdmin; actions: PhotosActions }) {
  const router = useRouter();
  const [data, setData] = React.useState(first);
  // After a failure the page is read again, and what it brings counts.
  const [read, setRead] = React.useState(first);
  if (first !== read) {
    setRead(first);
    setData(first);
  }
  const [busy, setBusy] = React.useState<null | "send" | "open" | "save">(null);
  const [said, setSaid] = React.useState<ZipSaid | null>(null);
  const [fault, setFault] = React.useState<string | null>(null);
  const [asked, setAsked] = React.useState<SitePhoto | null>(null);
  // A second press before the screen has changed does nothing.
  const working = React.useRef(false);

  async function work<T>(what: "send" | "save", fn: () => Promise<Res<T>>, done: (x: T) => void) {
    if (working.current) return;
    working.current = true;
    setBusy(what);
    setFault(null);
    const r = await fn().catch(() => LOST);
    working.current = false;
    setBusy(null);
    if (r.ok) done(r.data);
    else {
      // The line stands beside the zip button; further down in the grid it would not be seen.
      if (what === "send") setFault(r.error);
      else toast.error(r.error);
      router.refresh();
    }
    setAsked(null);
  }

  const send = (file: File) =>
    work(
      "send",
      async () => {
        setSaid(null);
        if (file.size > ZIP_MAX) return { ok: false, error: "The zip must be smaller than 40 MB." };
        const place = await actions.prepare(file.size);
        if (!place.ok) return place;
        // Phones and Windows call a zip by different names; the private folder knows one.
        const zip = new File([file], "photos.zip", { type: "application/zip" });
        const up = await createClient().storage.from(PRIVATE_BUCKET).uploadToSignedUrl(place.data.path, place.data.token, zip, { contentType: zip.type });
        if (up.error) return { ok: false, error: "The zip could not be sent. Check your connection and try again." };
        setBusy("open");
        return actions.unpack(place.data.path);
      },
      (x) => {
        setSaid(x.said);
        setData(x.now);
      },
    );
  // Every press can be taken back for ten seconds, and later under "Hidden".
  const undo = (press: () => void) => ({ duration: 10_000, action: { label: "Undo", onClick: press } });
  const hide = (id: string, person?: string) =>
    work("save", () => actions.hide({ id, ...(person ? { person } : {}) }), (x) => {
      setData(x.now);
      const now = x.now.photos.find((p) => p.id === id);
      toast.success(`${are(x.count)} hidden.`, now?.hiddenAt ? undo(() => void show(now, person)) : undefined);
    });
  const show = (p: SitePhoto, person?: string) =>
    work("save", () => actions.show({ id: p.id, ...(person ? { person } : {}), hiddenAt: p.hiddenAt! }), (x) => {
      setData(x.now);
      toast.success(x.count ? `${are(x.count)} on the website again.` : "It stays hidden, because another person in it is hidden.", x.count ? undo(() => void hide(p.id, person)) : undefined);
    });

  const [where, setWhere] = React.useState<string | null>(null);
  const groups = [...PLACES, OTHER, NOWHERE].filter((g) => data.photos.some((p) => groupsOf(p).includes(g)));
  // The last picture of a place can leave it.
  const here = where && groups.includes(where) ? where : null;
  const seen = data.photos.filter((p) => !here || groupsOf(p).includes(here));
  const on = seen.filter((p) => !p.hiddenAt);
  const off = seen.filter((p) => p.hiddenAt);
  const tiles = (list: SitePhoto[]) => (
    <ul className="grid min-w-0 grid-flow-dense grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-4">
      {list.map((p) => (
        <Tile key={p.id} photo={p} busy={busy !== null} press={() => setAsked(p)} />
      ))}
    </ul>
  );

  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-6)]">
      <div className="flex min-w-0 flex-col items-start gap-3">
        <label className={`${btn.primary} relative cursor-pointer has-disabled:pointer-events-none has-disabled:opacity-45 has-focus-visible:ring-2 has-focus-visible:ring-ring`}>
          {busy === "send" ? "Sending..." : busy === "open" ? "Unpacking..." : "Send a zip with pictures"}
          <input
            type="file"
            accept=".zip,application/zip,application/x-zip-compressed"
            className="sr-only"
            disabled={busy !== null}
            onClick={(e) => (e.currentTarget.value = "")}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void send(file);
            }}
          />
        </label>
        <p className="type-small text-muted-foreground">A picture with the same number is replaced. Hidden pictures stay hidden.</p>
        {fault ? <Notice tone="alert">{fault}</Notice> : null}
        {said ? (
          <div role="status" className="flex min-w-0 flex-col gap-1 type-body">
            <p className="font-semibold">{`${are(said.pictures)} in.`}</p>
            {said.hidden.length ? <p className="[overflow-wrap:anywhere]">{`Came in hidden, because the person is hidden: ${said.hidden.join(", ")}.`}</p> : null}
            {said.unnamed.length ? <p className="[overflow-wrap:anywhere]">{`No person is noted for ${said.unnamed.join(", ")}. You can hide these only one by one.`}</p> : null}
          </div>
        ) : null}
        {data.off ? <Notice>All pictures are switched off for the whole website at the moment.</Notice> : null}
        {data.loose.length ? (
          <div className="flex min-w-0 flex-col items-start gap-2">
            <Notice tone="alert">{`Hidden, but the old address still works: ${data.loose.join(", ")}.`}</Notice>
            <button
              type="button"
              disabled={busy !== null}
              className={btn.ink}
              onClick={() =>
                void work("save", actions.finish, (x) => {
                  setData(x);
                  toast.success("Done. The old addresses no longer work.");
                })
              }
            >
              Finish hiding
            </button>
          </div>
        ) : null}
        <p className="type-body font-semibold">{data.missing.length ? `${data.wanted - data.missing.length} of ${data.wanted} pictures are in.` : `All ${data.wanted} pictures are in.`}</p>
        {data.missing.length ? (
          <More summary={`Missing: ${data.missing.slice(0, 5).map((m) => m.id).join(", ")}${data.missing.length > 5 ? ` and ${data.missing.length - 5} more` : ""}`} className="w-full">
            <ul className="flex min-w-0 flex-col gap-1 type-small [overflow-wrap:anywhere]">
              {data.missing.map((m) => <li key={m.id}>{`${m.id}: ${m.on.join(", ")}`}</li>)}
            </ul>
            <p className="pt-2 type-small text-muted-foreground">The website closes up where a picture is missing.</p>
          </More>
        ) : null}
      </div>

      {groups.length > 1 ? (
        <div className="flex min-w-0 flex-col gap-2">
          <p id="where" className="type-small font-semibold">Where it stands</p>
          <div role="group" aria-labelledby="where" className={chipRow}>
            {[null, ...groups].map((g) => (
              <button key={g ?? "all"} type="button" aria-pressed={here === g} className={chipClass(here === g)} onClick={() => setWhere(g)}>
                {g ?? "All"}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {off.length ? (
        <Block title="Hidden" count={off.length}>
          {tiles(off)}
        </Block>
      ) : null}
      <Block title="On the website" count={on.length}>
        {on.length ? tiles(on) : <Empty>{data.photos.length ? "Every picture here is hidden." : "No pictures yet. The website is complete without them."}</Empty>}
      </Block>

      <MobileBottomSheet open={asked !== null} onOpenChange={(open) => (open || busy ? undefined : setAsked(null))} title={asked?.hiddenAt ? "Show this picture again?" : "Hide this picture?"} description={asked?.hiddenAt ? asked.hiddenFor.length ? "This person is hidden on the website." : "Everybody can see it on the website then." : "It leaves the website at once. Copies that people have saved stay with them."}>
        {asked ? (
          <div className="flex min-w-0 flex-col gap-4">
            {asked.url ? <Face photo={asked} className="max-h-[38svh] w-full bg-[var(--ds-tint)] object-contain" /> : null}
            {asked.hiddenAt ? (
              <>
                {asked.hiddenFor.map((code) => {
                  const all = data.photos.filter((p) => p.hiddenFor.includes(code));
                  return (
                    <button key={code} type="button" disabled={busy !== null} className={`${btn.ink} h-auto min-h-11 whitespace-normal`} onClick={() => void show(asked, code)}>
                      {asked.hiddenFor.length === 1 ? `Show every picture of this person again (${all.length})` : `Show every picture of person ${code} again (${all.length})`}
                    </button>
                  );
                })}
                <button type="button" disabled={busy !== null} className={asked.hiddenFor.length ? btn.quiet : btn.ink} onClick={() => void show(asked)}>
                  {asked.hiddenFor.length ? "Show only this picture" : "Show it again"}
                </button>
              </>
            ) : (
              <>
                <button type="button" disabled={busy !== null} className={btn.ink} onClick={() => void hide(asked.id)}>
                  Hide only this picture
                </button>
                {asked.people.map((code) => {
                  const all = data.photos.filter((p) => p.people.includes(code));
                  return (
                    <div key={code} className="flex min-w-0 flex-col gap-2 border-t border-[var(--ds-hairline)] pt-3">
                      <span className="flex min-w-0 flex-wrap gap-1.5" aria-hidden>
                        {all.slice(0, 6).map((p) => (p.url ? <Face key={p.id} photo={p} className="size-12 object-cover" /> : null))}
                      </span>
                      <button type="button" disabled={busy !== null} className={`${btn.quiet} h-auto min-h-11 whitespace-normal`} onClick={() => void hide(asked.id, code)}>
                        {asked.people.length === 1 ? `Hide every picture of this person (${all.length})` : `Hide every picture of person ${code} (${all.length})`}
                      </button>
                    </div>
                  );
                })}
              </>
            )}
            <button type="button" disabled={busy !== null} className={btn.ghost} onClick={() => setAsked(null)}>
              Back
            </button>
          </div>
        ) : null}
      </MobileBottomSheet>
    </div>
  );
}

function Face({ photo, className }: { photo: SitePhoto; className: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- small files from our own storage, some behind a short link
  return <img src={photo.url!} alt={photo.alt} loading="lazy" decoding="async" className={`rounded-md ${className}`} />;
}

function Tile({ photo, busy, press }: { photo: SitePhoto; busy: boolean; press: () => void }) {
  const hidden = photo.hiddenAt !== null;
  const wide = photo.shape > 1;
  const box = { aspectRatio: String(photo.shape) };
  return (
    <li className={`flex min-w-0 flex-col gap-2 ${wide ? "col-span-2" : ""}`}>
      <div className="w-full min-w-0" style={box}>
        {photo.url ? <Face photo={photo} className={`size-full bg-[var(--ds-tint)] object-cover ${hidden ? "opacity-45 grayscale" : ""}`} /> : <span className="grid size-full place-items-center rounded-md bg-[var(--ds-tint)] type-small text-muted-foreground">No file</span>}
      </div>
      <div className={`flex min-w-0 gap-2 ${wide ? "items-center justify-between" : "flex-col"}`}>
        <div className="min-w-0">
          <Status tone={hidden || (photo.whole && !photo.on.length) ? "quiet" : photo.whole ? "ok" : "alert"} className="font-semibold">
            {hidden ? "Hidden" : !photo.whole ? "A file is missing" : photo.on.length ? "On the website" : "Not used now"}
          </Status>
          <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{`${photo.id}: ${photo.on.join(", ") || "on no page"}`}</p>
        </div>
        <button type="button" disabled={busy} aria-label={hidden ? `Show picture ${photo.id} again` : `Hide picture ${photo.id}`} className={btn.quiet} onClick={press}>
          {hidden ? "Show again" : "Hide"}
        </button>
      </div>
    </li>
  );
}
