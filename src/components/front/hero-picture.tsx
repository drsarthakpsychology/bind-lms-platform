import { CITY_CSS } from "./styles/city";

/**
 * The first picture of the homepage: the city, the map of the website. Every
 * building is one topic (./topics.ts). Everything about the picture stands here,
 * so that another one can take its place:
 *
 *   css      its styles, put into the page
 *   script   public/front/city/play.js: start(stage, V), called by public/front/page.js
 *            V = {places, openPlace(id, from), onPlace(fn), calm()}
 *   Still    what the server draws: it must already look finished without the script
 *
 * The files in public/front/city are copied as they are from the workshop of the
 * city; never change them here. play.js itself decides whether the 3D (map.js,
 * about 170 KB) comes: never on a weak phone or a slow line. Its sound switch
 * stays hidden until somebody has listened to it (V.sound).
 */
const STILLS = "/front/city/stills";
/** The same choice as in play.js: the shape of the place, and the light in India now. A line of script, because play.js changes the picture itself later. */
const CHOOSE = `(function(s){var i=s.previousElementSibling,t=i.closest("#stage"),h=+new Intl.DateTimeFormat("en-GB",{hour:"numeric",hourCycle:"h23",timeZone:"Asia/Kolkata"}).format(new Date()),e=h<5||h>16;if(e)t.classList.add("eve");i.src="${STILLS}/"+(t.clientWidth/t.clientHeight<1.12?"phone":"wide")+"-"+(e?"evening":"day")+".webp"})(document.currentScript)`;

function City() {
  return (
    <>
      <div className="sky" aria-hidden><i /></div>
      <div className="flat">
        {/* eslint-disable-next-line @next/next/no-img-element -- plain HTML page, and the file is already small */}
        <img className="still" alt="A small island city with a round garden tower, a library, a college and more, each for one topic." fetchPriority="high" decoding="async" draggable={false} />
        <script dangerouslySetInnerHTML={{ __html: CHOOSE }} />
        <noscript dangerouslySetInnerHTML={{ __html: `<img class="still" src="${STILLS}/phone-day.webp" alt="">` }} />
      </div>
    </>
  );
}

export const PICTURE = { name: "city", css: CITY_CSS, script: "/front/city/play.js", Still: City } as const;

export function HeroPicture() {
  return (
    <div id="stage" className="city" data-script={PICTURE.script}>
      <PICTURE.Still />
    </div>
  );
}
