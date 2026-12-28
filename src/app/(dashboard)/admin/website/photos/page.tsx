import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import { FRONT_LIVE } from "@/lib/front/live";
import { finishHidingAction, hidePhotosAction, preparePhotosAction, showPhotoAction, unpackPhotosAction } from "@/lib/site-photos/actions";
import { PHOTOS_SQL } from "@/lib/site-photos/rules";
import { adminPhotos } from "@/lib/site-photos/server";
import { AdminPage, LoadError, Notice } from "../../_v2/kit";
import { PhotosDesk } from "./photos-desk";

export const metadata: Metadata = { title: "Photos" };
export const dynamic = "force-dynamic";
/** Unpacking the zip and storing every picture. */
export const maxDuration = 120;

/** The pictures of the public website: send them as one zip, hide one or every picture of a person. Full admins only. */
export default async function AdminWebsitePhotosPage() {
  if (!isSuperAdmin(await requireAdmin())) redirect("/admin");
  const data = await adminPhotos().catch((e: unknown) => (console.error("website photos not loaded:", e instanceof Error ? e.message : e), null));
  return (
    <AdminPage title="Photos" lead={FRONT_LIVE ? "The pictures on the public website." : "For the new website. Visitors see them when it is switched on."} back={{ href: "/admin/website", label: "Your website" }} width="default">
      {!data ? <LoadError what="the photos" href="/admin/website/photos" /> : !data.ready ? <Notice>Not switched on yet. It needs the database update {PHOTOS_SQL}.</Notice> : <PhotosDesk data={data} actions={{ prepare: preparePhotosAction, unpack: unpackPhotosAction, hide: hidePhotosAction, show: showPhotoAction, finish: finishHidingAction }} />}
    </AdminPage>
  );
}
