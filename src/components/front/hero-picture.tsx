import type { FrontView } from "@/lib/front/facts";
import { PictureA } from "./picture-a";
import { PictureC } from "./picture-c";
import { PICTURE_A_CSS } from "./styles/picture-a";
import { PICTURE_C_CSS } from "./styles/picture-c";

/**
 * THE ONE REPLACEABLE PART OF THE FIRST SCREEN.
 *
 * The words come first, the picture is a still, and what moves comes last. A picture has:
 *   name     goes on <html data-picture="...">, so its styles can also place the words
 *   css      its styles, sent with the page
 *   script   a module in /public/front with `start(stage, V)`; the page loads it
 *            after the words stand, and gives it the ids of the rooms, the
 *            facts, openRoom() and onRoom() (see public/front/page.js)
 *   ownRooms true when the picture shows the seven questions and answers itself;
 *            false gives it the page's own row of buttons and answers below
 *   Still    what the server draws: it must already look finished without the script
 */
type Picture = { name: string; css: string; script: string; parts: readonly string[]; ownRooms: boolean; Still: (p: { v: FrontView }) => React.ReactNode };
const PICTURES = {
  /** The 3D clinic: Kavya's choice. play.js itself decides whether clinic.js (3D, about 170 KB) comes: never on a weak phone or a slow line. */
  a: { name: "a", css: PICTURE_A_CSS, script: "/front/toy/play.js", parts: ["/front/toy/clinic.js"], ownRooms: false, Still: PictureA },
  /** The case sheet: the one before. `parts`: what its file imports, so all of it comes in one go. */
  c: { name: "c", css: PICTURE_C_CSS, script: "/front/picture-c.js", parts: ["/front/people.js", "/front/rooms.js", "/front/pen.js"], ownRooms: true, Still: PictureC },
} as const satisfies Record<string, Picture>;

/** TO CHANGE THE PICTURE: write a or c. */
export const PICTURE: Picture = PICTURES.a;

/**
 * THE DOOR TO THE GAME: nothing is shown while this is null. When the big game
 * stands on its own page, write its address ("/play"): a button "Play" then
 * stands under the picture, on every size of screen.
 */
export const PLAY_PAGE: string | null = null;

export function HeroPicture({ v }: { v: FrontView }) {
  return (
    <div id="stage" data-script={PICTURE.script} data-parts={PICTURE.parts.join(" ")}>
      <PICTURE.Still v={v} />
    </div>
  );
}
