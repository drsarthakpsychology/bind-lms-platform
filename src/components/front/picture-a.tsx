import type { FrontView } from "@/lib/front/facts";

/**
 * Version A of the first picture, Kavya's choice of 27 December: the 3D clinic.
 * The server draws only a still of it, so words and picture stand before any
 * script. public/front/toy/play.js brings the living scene into the same place
 * later; a weak phone, a slow line and "less movement" keep the stills.
 * The seven questions and answers are the page's own (ownRooms false).
 *
 * The files in public/front/toy are copied as they are from the workshop of the
 * clinic; never change them here.
 */
const STILLS = "/front/toy/stills";
/**
 * Which still: the closed clinic only where the opening will play, else the open one; the small file on a phone.
 * A line of script and not <picture>, because play.js changes `src` itself later.
 */
const CHOOSE = `(function(s){var h=document.documentElement,c=navigator.connection;s.previousElementSibling.src="${STILLS}/"+(h.classList.contains("still")||matchMedia("(prefers-reduced-motion:reduce)").matches||(c&&c.saveData)?"open":"shut")+(innerWidth<700?"-s":"")+".webp"})(document.currentScript)`;

export function PictureA({}: { v: FrontView }) {
  return (
    <div className="flat">
      <div className="frame">
        {/* eslint-disable-next-line @next/next/no-img-element -- plain HTML page, and the file is already small */}
        <img className="base" width={1300} height={1000} alt="A drawn toy clinic with six rooms and a staircase, and a house across the road." fetchPriority="high" decoding="async" draggable={false} />
        <script dangerouslySetInnerHTML={{ __html: CHOOSE }} />
        <noscript dangerouslySetInnerHTML={{ __html: `<img src="${STILLS}/open-s.webp" width="1300" height="1000" alt="">` }} />
      </div>
    </div>
  );
}
