/**
 * EVERY PICTURE OF THE PUBLIC WEBSITE. To take somebody out: `agreed: false` on
 * that number (a portrait: `{ ...PORTRAIT, agreed: false }`). The picture is then nowhere, and every page closes up.
 *
 * up, wide  the point that stays in sight, left and top, in an upright and in a wide place
 * hall      taken at a talk in a big hall: call it "a talk", never "our students"
 * The words after the slashes: the page a picture was chosen for.
 *
 * The files (<number>-s.webp and <number>-l.webp) are NOT in this repository,
 * because it is public. They are shown as soon as they stand in
 * public/front/photos: next.config.ts looks once, when the website is built,
 * and a number whose two files are not both there is simply not shown.
 * FRONT_PHOTOS is only needed to change that:
 *   none          no pictures anywhere; every page is complete without them
 *   an address    "https://...", when the files stand somewhere else. The host
 *                 must be allowed in the img-src of next.config.ts.
 */
export type Picture = { alt: string; /** Width and height of the large file. */ size: readonly [number, number]; /** Width of the small file. */ small?: number; up: string; wide: string; agreed: boolean; hall?: true };
const PORTRAIT: Picture = { alt: "A student in a white coat smiles.", size: [800, 1000], small: 320, up: "50% 50%", wide: "50% 50%", agreed: true };

const LIST = {
  "4": { alt: "A student in a white coat writes notes while others read.", size: [1080, 1066], up: "45% 55%", wide: "45% 52%", agreed: true }, // /certificate lead, small or medium only (1,080 px original)
  "61": { alt: "A teacher in a dark red shirt explains a slide.", size: [1600, 1600], up: "42% 40%", wide: "42% 32%", agreed: true }, // /doctors
  "83": { alt: "A teacher sitting on a chair explains with both hands.", size: [1600, 1600], up: "45% 38%", wide: "45% 35%", agreed: true }, // /doctors
  "88": { alt: "Two students with notebooks listen closely, one is writing.", size: [1600, 2133], up: "50% 52%", wide: "50% 50%", agreed: true }, // / wall
  "97": { alt: "A doctor speaks to a camera under a studio lamp while someone listens.", size: [1600, 2593], up: "50% 42%", wide: "52% 38%", agreed: true }, // /online second
  "99": { alt: "A student smiles while speaking into a microphone, with other students around.", size: [1600, 1707], up: "53% 40%", wide: "53% 35%", agreed: true }, // / wall; also /waitlist
  "108": { alt: "Students and a teacher sit together in the clinic waiting room and smile at the camera.", size: [1600, 1707], up: "75% 65%", wide: "55% 65%", agreed: true }, // /parents lead
  "125": { alt: "A teacher in a flowered top smiles towards the class.", size: [1600, 2133], up: "45% 45%", wide: "45% 40%", agreed: true }, // /doctors
  "181": { alt: "An audience member in a hall seat speaks into a microphone.", size: [1600, 2040], up: "55% 45%", wide: "55% 40%", agreed: true, hall: true }, // /questions second (hall event)
  "200": { alt: "An audience member in a hall asks a question into a microphone.", size: [1600, 2221], up: "62% 42%", wide: "60% 38%", agreed: true, hall: true }, // /colleges third (hall event)
  "202": { alt: "An audience member with glasses asks a question.", size: [1600, 2222], up: "60% 38%", wide: "60% 32%", agreed: true, hall: true }, // /questions lead (hall event)
  "203": { alt: "A listener rests the chin on one hand and thinks.", size: [1600, 2222], up: "52% 38%", wide: "50% 34%", agreed: true, hall: true }, // /free lead (hall event)
  "212": { alt: "A speaker faces a hall full of students.", size: [1600, 899], up: "58% 45%", wide: "50% 48%", agreed: true, hall: true }, // /colleges second (hall event)
  "296": { alt: "A student in a white coat asks a question into a microphone.", size: [1600, 1600], up: "38% 45%", wide: "40% 38%", agreed: true }, // / wall
  "305": { alt: "A speaker in glasses and a black shirt looks towards the audience.", size: [1600, 1600], up: "55% 40%", wide: "55% 35%", agreed: true, hall: true }, // /doctors
  "317": { alt: "Students in white coats listen, one with a pen in the hand.", size: [1600, 2133], up: "52% 52%", wide: "52% 55%", agreed: true }, // / wall
  "349": { alt: "A psychiatry class seen through the open door of a hospital ward, with the ward sign above the door.", size: [1600, 2133], up: "53% 45%", wide: "53% 40%", agreed: true }, // / (home) phone lead; also /psychology-internship
  "350": { alt: "A ward at the hospital with an empty bed and chairs in front, and a class going on in the next room.", size: [1600, 2133], up: "55% 45%", wide: "52% 48%", agreed: true }, // /psychology-internship lead
  "351": { alt: "Inside the ward: a teacher speaks, students sit in front with notebooks.", size: [1600, 2133], up: "50% 45%", wide: "50% 52%", agreed: true }, // /psychology-internship, behind the door
  "352": { alt: "Students in white coats sit in rows and write in their notebooks.", size: [1600, 1200], up: "55% 60%", wide: "55% 55%", agreed: true }, // /fees lead
  "358": { alt: "A full room of students listens to a class.", size: [1600, 1200], up: "45% 70%", wide: "45% 68%", agreed: true }, // /parents second; also /colleges
  "373": { alt: "A student sitting between two hospital beds speaks into a microphone.", size: [1600, 2133], up: "38% 40%", wide: "38% 38%", agreed: true }, // / wall
  "379": { alt: "A teacher explains a slide to a class.", size: [1600, 2487], up: "50% 48%", wide: "50% 48%", agreed: true }, // /syllabus lead
  "380": { alt: "A student writes notes in a lined notebook beside a hospital bed.", size: [1600, 1856], up: "60% 60%", wide: "60% 60%", agreed: true }, // / sequence 4, the notebook
  "386": { alt: "A student with an open notebook asks a question into a microphone.", size: [1600, 2133], up: "46% 45%", wide: "46% 40%", agreed: true }, // / wall
  "396": { alt: "Students fill a dim room while a teacher explains something with a raised hand.", size: [1600, 1200], up: "66% 45%", wide: "60% 42%", agreed: true }, // / sequence 1, the class
  "407": { alt: "A teacher in a dark jacket smiles with folded arms beside a slide.", size: [1600, 1200], up: "28% 40%", wide: "40% 40%", agreed: true }, // /doctors lead
  "412": { alt: "A student in a white coat speaks into a microphone with papers on the lap.", size: [1600, 2133], up: "45% 40%", wide: "45% 38%", agreed: true }, // / wall
  "426": { alt: "A student holds up a pen while asking a question.", size: [1600, 2133], up: "42% 38%", wide: "42% 32%", agreed: true }, // / wall
  "436": { alt: "A student waits with a microphone while others listen behind.", size: [1600, 2133], up: "58% 45%", wide: "55% 38%", agreed: true }, // / wall
  "443": { alt: "A student writes handwritten study notes with a pen.", size: [1600, 2133], up: "65% 65%", wide: "65% 78%", agreed: true }, // /syllabus second
  "459": { alt: "A student listens with a pen and a microphone in the hands.", size: [1600, 2133], up: "55% 45%", wide: "55% 42%", agreed: true }, // / wall
  "483": { alt: "A student smiles while holding a microphone.", size: [1600, 2133], up: "55% 42%", wide: "55% 36%", agreed: true }, // /waitlist lead
  "489": { alt: "A student presents a slide on insight while a teacher sits and listens with folded arms.", size: [1600, 1200], up: "80% 65%", wide: "50% 44%", agreed: true }, // / sequence 3, the correction; also /psychology-internship
  "492": { alt: "A student in a white coat points at a slide about insight.", size: [1600, 2133], up: "60% 45%", wide: "55% 42%", agreed: true }, // /certificate second; also /syllabus
  "500": { alt: "A student in a white coat explains a slide beside a hospital bed.", size: [1600, 2133], up: "62% 60%", wide: "60% 52%", agreed: true }, // /psychology-internship second
  "511": { alt: "Students listen in class while a laptop records the teacher.", size: [1600, 900], up: "80% 65%", wide: "55% 60%", agreed: true }, // /online lead
  "548": { alt: "A teacher speaks beside a hospital bed, seen from a dark doorway.", size: [1600, 2133], up: "55% 62%", wide: "55% 58%", agreed: true }, // / sequence 5, the room
  "567": { alt: "A student listens and thinks, pen at the chin, notebook on the lap.", size: [1600, 2133], up: "50% 35%", wide: "52% 30%", agreed: true }, // /free second; spare for the wall
  "596": { alt: "A student sits on a hospital bed and listens with a microphone in the hands.", size: [1600, 2133], up: "45% 40%", wide: "45% 38%", agreed: true }, // /fees second
  "628": { alt: "A teacher stands by a hospital bed next to a slide about signs of depression.", size: [1600, 2133], up: "52% 45%", wide: "55% 45%", agreed: true }, // /syllabus third
  "647": { alt: "A teacher in a brown jacket points to the side while explaining.", size: [1600, 2133], up: "58% 45%", wide: "50% 40%", agreed: true }, // /doctors, wide band or quote
  "653": { alt: "A student in a white coat holds a microphone, with an open notebook on the lap.", size: [1600, 2133], up: "50% 32%", wide: "50% 30%", agreed: true }, // / sequence 2, the question
  "668": { alt: "A full class in the dark looks towards a teacher standing beside a bright slide.", size: [1600, 1200], up: "62% 50%", wide: "50% 55%", agreed: true }, // / laptop lead
  "684": { alt: "A student in a pink sweater listens with a microphone and a notebook.", size: [1600, 2133], up: "50% 35%", wide: "52% 28%", agreed: true }, // / wall
  "690": { alt: "A teacher leans on a hospital bed and explains with one hand.", size: [1600, 2133], up: "45% 35%", wide: "45% 30%", agreed: true }, // /psychology-internship third
  "699": { alt: "Four students beside a hospital bed, one speaks into a microphone.", size: [1600, 1200], up: "72% 45%", wide: "55% 38%", agreed: true }, // /colleges lead
  "704": { alt: "Students sit in rows by a window and listen.", size: [1600, 1200], up: "45% 55%", wide: "45% 26%", agreed: true }, // / wall, wide place
  group: { alt: "Students stand close together in a classroom and smile at the camera.", size: [1600, 710], up: "46% 50%", wide: "50% 45%", agreed: true }, // / come and look first
  p01: { ...PORTRAIT },
  p02: { ...PORTRAIT },
  p03: { ...PORTRAIT },
  p04: { ...PORTRAIT },
  p05: { ...PORTRAIT },
  p06: { ...PORTRAIT },
  p07: { ...PORTRAIT },
  p08: { ...PORTRAIT },
  p09: { ...PORTRAIT },
  p10: { ...PORTRAIT },
  p11: { ...PORTRAIT },
  p12: { ...PORTRAIT },
  p13: { ...PORTRAIT },
  p14: { ...PORTRAIT },
  p15: { ...PORTRAIT },
  p16: { ...PORTRAIT },
} satisfies Record<string, Picture>;
export type PhotoId = keyof typeof LIST;
export const PHOTOS: Record<PhotoId, Picture> = LIST;

/** The wall of students on the homepage, in this order. */
export const WALL = (Object.keys(LIST) as PhotoId[]).filter((id) => /^p\d/.test(id)).sort();

const HERE = "/front/photos";
/** The numbers that stood in public/front/photos when the website was built. Written in by next.config.ts: it must be named in full. */
const built = () => process.env.FRONT_PHOTOS_HERE ?? "";

/** Where the files are, or null: then no picture is shown. */
export function photoBase(at = process.env.FRONT_PHOTOS, here = built()): string | null {
  if (at === "none") return null;
  if (at && /^(\/|https:\/\/)/.test(at)) return at.replace(/\/$/, "");
  return here ? HERE : null;
}
export function shows(id: PhotoId, at = process.env.FRONT_PHOTOS, here = built()): boolean {
  if (!PHOTOS[id].agreed || !photoBase(at, here)) return false;
  // Told where they are: all of them stand there. Found in our own folder: only what is really there.
  return !!(at && /^(\/|https:\/\/)/.test(at)) || here.split(",").includes(id);
}
/** The first of these that may be shown. */
export const firstOf = (...ids: PhotoId[]): PhotoId | null => ids.find((id) => shows(id)) ?? null;

/**
 * On switch day the build must not go on without its pictures. Every agreed
 * number that is not there, as one message; null when all is well. Said on
 * purpose to do without (FRONT_PHOTOS=none) or to take them from elsewhere: fine.
 */
export function missingPictures(live: boolean, here: string, at = process.env.FRONT_PHOTOS): string | null {
  if (!live || at === "none" || (at && /^(\/|https:\/\/)/.test(at))) return null;
  const there = here.split(",");
  const gone = (Object.keys(PHOTOS) as PhotoId[]).filter((id) => PHOTOS[id].agreed && !there.includes(id));
  if (!gone.length) return null;
  return `The new website is switched on (FRONT_LIVE), but pictures are missing in public/front/photos: ${gone.join(", ")}. Put <number>-s.webp and <number>-l.webp there and take the folder out of .gitignore. Or set FRONT_PHOTOS to the address where they stand, or to "none" to go live without pictures. A picture that must not be shown: agreed: false in src/components/front/photos.ts.`;
}
