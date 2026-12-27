"use client";

import dynamic from "next/dynamic";

/**
 * Parts of the signed-in shell that most visits never show: the first-login
 * details, the page about the number, the profile photo step, the OPD preferences form, "You start on",
 * and the admin's Add people panel. Each is its own file, loaded only when the
 * server sends it, so no other page carries them. They are still drawn on the
 * server, so nothing appears late. (A server file cannot split them itself:
 * dynamic() must be called from a "use client" file.)
 */
export const DetailsGate = dynamic(() => import("@/components/profile/details-gate").then((m) => m.DetailsGate));
export const NumberGate = dynamic(() => import("@/components/profile-number/number-gate").then((m) => m.NumberGate));
export const PhotoGate = dynamic(() => import("@/components/profile-photo/photo-gate").then((m) => m.PhotoGate));
export const PhotoAfterThis = dynamic(() => import("@/components/profile-photo/photo-gate").then((m) => m.PhotoAfterThis));
export const OpdMustFill = dynamic(() => import("@/components/clinic/opd-must-fill").then((m) => m.OpdMustFill));
export const AddPeoplePanel = dynamic(() => import("@/components/admin/add-people-panel").then((m) => m.AddPeoplePanel));
