"use client";

import * as React from "react";

import { WaitMoment } from "@/components/motion/wait-moment";
import { ArticleLoading, BoardLoading, FormLoading, ListLoading, PanelBones, ProfileLoading, StatsLoading, TableLoading } from "./loading";
import { ProgressLine } from "./parts";
import { PendingRing, SaveButton, SavedMark, SaveError, type SaveStatus } from "./save";

/**
 * Every shape of the round 12 loading kit on one page, for the layout checker
 * and screenshots (light, dark, 320 to 1440px). Not linked from anywhere a
 * student goes. Each shape is drawn `still`, so it shows at once.
 */
export const GALLERY_SHAPES = ["list", "form", "article", "profile", "stats", "table", "board", "panel", "wait", "save", "progress"] as const;
export type GalleryShape = (typeof GALLERY_SHAPES)[number];

function Shape({ name }: { name: GalleryShape }) {
  switch (name) {
    case "list":
      return <ListLoading title="Leave" back="Clinic" rows={5} sub still />;
    case "form":
      return <FormLoading title="Settings" back fields={4} still />;
    case "article":
      return <ArticleLoading back="Notifications" still />;
    case "profile":
      return <ProfileLoading still />;
    case "stats":
      return <StatsLoading title="Progress" numbers={3} rows={4} still />;
    case "table":
      return <TableLoading title="Students" columns={5} rows={6} filters={3} still />;
    case "board":
      return <BoardLoading title="Pipeline" columns={4} still />;
    case "panel":
      return (
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-1 sm:px-0">
          <PanelBones lines={4} still />
          <PanelBones rows={3} still />
        </div>
      );
    case "wait":
      return (
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-1 sm:px-0">
          <WaitMoment text="Getting your patient ready" />
          <WaitMoment text="Still loading: this is slower than usual" inline size={48} announce={false} />
        </div>
      );
    case "save":
      return (
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-1 sm:px-0">
          {(["idle", "slow", "saved", "error"] as SaveStatus[]).map((st) => (
            <div key={st} className="flex flex-col gap-2">
              <SaveButton status={st} className="w-full md:w-72">
                Send request
              </SaveButton>
              {st === "error" ? <SaveError message="Could not save. Check your connection and try again." /> : null}
            </div>
          ))}
          <div className="flex items-center gap-4">
            <SavedMark />
            <PendingRing delayMs={0} />
          </div>
        </div>
      );
    case "progress":
      return (
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-1 sm:px-0">
          <ProgressLine pct={62} label="Done" />
          <ProgressLine pct={45} label="Read" size="md" tone="brand" />
          <ProgressLine pct={30} label="Time used" size="lg" framed kind="meter" />
        </div>
      );
  }
}

export function LoadingGallery({ only }: { only?: GalleryShape }) {
  const names = only ? [only] : GALLERY_SHAPES;
  return (
    <div className="flex w-full min-w-0 flex-col gap-16">
      {names.map((n) => (
        <section key={n} data-gallery={n} aria-label={n} className="min-w-0">
          <Shape name={n} />
        </section>
      ))}
    </div>
  );
}
