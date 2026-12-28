/**
 * EVERY PICTURE OF THE PUBLIC WEBSITE. To take somebody out: `agreed: false` on
 * that number (a portrait: `{ ...PORTRAIT, agreed: false }`). The picture is then nowhere, and every page closes up.
 *
 * up, wide  the point that stays in sight, left and top, in an upright and in a wide place
 * hall      taken at a talk in a big hall: call it "a talk", never "our students"
 * The words after the slashes: the page a picture was chosen for.
 *
 * The files (<number>-s.webp and <number>-l.webp) are NOT in this repository,
 * because it is public. Kavya sends them on the dashboard, "Your website",
 * "Photos", and takes a picture or a person out there: see src/lib/site-photos.
 * On a developer's computer the files in public/front/photos count instead.
 * FRONT_PHOTOS=none: no pictures anywhere; every page is complete without them.
 */
export type Picture = { alt: string; /** Width and height of the large file. */ size: readonly [number, number]; /** Width of the small file. */ small?: number; /** Width of a middle file (-m), for landscape pictures on a phone. */ mid?: number; up: string; wide: string; agreed: boolean; hall?: true };
const PORTRAIT: Picture = { alt: "A student in a white coat smiles.", size: [800, 1000], small: 320, up: "50% 50%", wide: "50% 50%", agreed: true };

const LIST = {
  "350": { alt: "A ward at the hospital with an empty bed and chairs in front, and a class going on in the next room.", size: [1600, 2133], up: "55% 45%", wide: "52% 48%", agreed: true }, // /psychology-internship lead
  "511": { alt: "Students listen in class while a laptop records the teacher.", size: [1920, 1080], small: 800, mid: 1080, up: "80% 65%", wide: "55% 60%", agreed: true },
  "668": { alt: "A full class in the dark looks towards a teacher standing beside a bright slide.", size: [2000, 1333], small: 800, mid: 1080, up: "62% 50%", wide: "50% 55%", agreed: true },
  // Cut to the shape in which they are shown (28 December 2026), so the middle is right everywhere.
  "600": { alt: "Students sit together on and beside a hospital bed and listen.", size: [2000, 1333], small: 800, mid: 1080, up: "50% 40%", wide: "50% 28%", agreed: true },
  "506": { alt: "A teacher explains with a raised finger, students sit in front.", size: [2000, 1176], small: 800, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "97": { alt: "A teacher speaks to a camera, a student listens in front.", size: [1764, 1176], small: 800, mid: 1080, up: "50% 40%", wide: "50% 4%", agreed: true },
  "351": { alt: "Through the door of the ward: a teacher speaks, students sit in front.", size: [2000, 1333], small: 800, mid: 1080, up: "50% 40%", wide: "50% 45%", agreed: true },
  "352": { alt: "Students in white coats sit in rows and write in their notebooks.", size: [2000, 1333], small: 800, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "410": { alt: "A student explains with one hand, a notebook on her lap.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "460": { alt: "Students sit close together and listen.", size: [1600, 1067], small: 800, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "483": { alt: "A student smiles, a microphone in front of her.", size: [1600, 1067], small: 800, mid: 1080, up: "50% 40%", wide: "50% 0%", agreed: true },
  "443": { alt: "A hand writes study notes with a pen.", size: [1600, 1067], small: 800, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "426": { alt: "A student holds up a pen while asking a question.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "373": { alt: "A student sitting between two hospital beds speaks into a microphone.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "412": { alt: "A student in a white coat speaks into a microphone.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "653": { alt: "A student in a white coat holds a microphone, with an open notebook on the lap.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "620": { alt: "A student in a checked shirt speaks into a microphone, others listen beside her.", size: [1600, 1280], small: 600, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "703": { alt: "Two students stand in front of the class, one holds a small microphone.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "733": { alt: "A student sits on a hospital bed and speaks from notes.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "311": { alt: "A student in a white coat bends over the notes and writes.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "399": { alt: "Students in close rows write on paper and on a tablet.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "567": { alt: "A student listens and thinks, a hand at the chin.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "570": { alt: "Three students in dark clothes listen, seen from the side.", size: [1600, 1280], small: 600, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "684": { alt: "A student in a pink sweater listens with a microphone and a notebook.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "212": { alt: "A speaker faces a large hall full of students.", size: [2396, 1348], small: 800, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "222": { alt: "A student stands in a full hall and asks a question.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "284": { alt: "Three students in hall seats, one smiles with a microphone in the hand.", size: [1600, 1280], small: 600, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "202": { alt: "A student with glasses asks a question.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "200": { alt: "A student in a hall seat asks a question into a microphone.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "276": { alt: "A student speaks into a microphone, rows of students behind.", size: [2400, 1350], small: 800, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "203": { alt: "A student rests the chin on one hand and listens.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "644": { alt: "Several rows of students write in warm light.", size: [1600, 1067], small: 800, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "712": { alt: "Four students stand in front of the class, seen over the heads of the others.", size: [2000, 1333], small: 800, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "99": { alt: "A student smiles while speaking into a microphone.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "592": { alt: "A student in a checked shirt explains something, a friend listens.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "386": { alt: "A student with an open notebook asks a question into a microphone.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "614": { alt: "A student speaks into a microphone, others sit all around.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "358": { alt: "A full room of students listens to a class.", size: [2000, 1333], small: 800, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "teacher-1": { alt: "A teacher in a black shirt and glasses.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "teacher-2": { alt: "A teacher in a printed shawl explains.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "teacher-3": { alt: "A teacher in a flowered top smiles towards the class.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "407": { alt: "A teacher in a dark jacket smiles with folded arms beside a slide.", size: [2000, 1250], small: 800, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "433": { alt: "A student speaks into a microphone and lifts one hand.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "758": { alt: "A student in a white coat speaks into a microphone, others listen beside her.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "742": { alt: "A full classroom, many students in white coats.", size: [1967, 1106], small: 800, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "784": { alt: "Students sit in close rows and listen.", size: [2000, 1333], small: 800, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "772": { alt: "Rows of students in white coats, some write in their notebooks.", size: [2400, 1500], small: 800, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "745": { alt: "A teacher makes a point, students sit in front.", size: [1600, 1280], small: 600, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "750": { alt: "A full class in the ward looks to the teacher and a slide.", size: [2000, 1250], small: 800, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "562": { alt: "A full class in the ward, students write in their notebooks.", size: [2160, 1215], small: 800, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "645": { alt: "Rows of students listen and write in soft lamp light.", size: [2000, 1333], small: 800, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "628": { alt: "A teacher explains a slide beside a ward bed, lit by one lamp.", size: [1600, 1280], small: 600, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "731": { alt: "Three students in front of the class, one speaks into a microphone.", size: [1600, 1067], small: 800, mid: 1080, up: "50% 20%", wide: "50% 8%", agreed: true },
  "652w": { alt: "A student with glasses asks a question into a microphone.", size: [2000, 1333], small: 800, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "kavya": { alt: "A man in a yellow kurta speaks into a microphone on a dark stage.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "510": { alt: "A student in a white coat smiles in class.", size: [2000, 1333], small: 800, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
  "476": { alt: "A student in a cream jacket listens closely.", size: [1200, 1500], small: 600, up: "50% 40%", wide: "50% 40%", agreed: true },
  "564": { alt: "Students in white coats and jackets listen in rows.", size: [2000, 1250], small: 800, mid: 1080, up: "50% 40%", wide: "50% 40%", agreed: true },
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

/** Where the pictures stand and which of them may be shown (src/lib/site-photos/server.ts). */
export type PhotoPlace = { base: string; /** Numbers, and "511-m" when the middle file is there too. */ have: readonly string[]; /** Notes every picture the pages ask for, shown or not (src/lib/site-photos/places.ts). */ asked?: Set<string> };
let place: PhotoPlace | null = null;
/** Draws with these pictures. Nothing may wait inside `draw`: two pages drawn at once share this. */
export function withPhotos<T>(p: PhotoPlace | undefined, draw: () => T): T {
  const before = place;
  place = p ?? before;
  try {
    return draw();
  } finally {
    place = before;
  }
}

/** The ward door on the homepage. The preview of a shared link is made of it, so both are hidden and shown together. */
export const DOOR: PhotoId = "350";
const HERE = "/front/photos";
/** The numbers in public/front/photos on a developer's computer, never on the real website. Written in by next.config.ts: it must be named in full. */
const built = () => process.env.FRONT_PHOTOS_HERE ?? "";
/** Another address, for tests and trials. Not on the real website: hiding a picture would not work there. */
const other = (at?: string) => (at && process.env.NODE_ENV !== "production" && /^(\/|https:\/\/)/.test(at) ? at.replace(/\/$/, "") : null);
/** True: the pictures do not come from the storage. */
export const ownPhotos = (at = process.env.FRONT_PHOTOS, here = built()): boolean => at === "none" || !!other(at) || !!here;

/** Where the files are, or null: then no picture is shown. */
export function photoBase(at = process.env.FRONT_PHOTOS, here = built()): string | null {
  if (at === "none") return null;
  return other(at) ?? (here ? HERE : (place?.base ?? null));
}
export function shows(id: PhotoId, at = process.env.FRONT_PHOTOS, here = built()): boolean {
  place?.asked?.add(id);
  if (!PHOTOS[id].agreed || !photoBase(at, here)) return false;
  // Told where they are: all of them stand there. Otherwise only what is really there.
  return !!other(at) || (here ? here.split(",") : place!.have).includes(id);
}
/** The middle file is there: a page never names one that was not sent. */
export const hasMiddle = (id: PhotoId, at = process.env.FRONT_PHOTOS, here = built()): boolean => !!PHOTOS[id].mid && (!!other(at) || (here ? here.split(",") : (place?.have ?? [])).includes(`${id}-m`));
/** The picture of a shared link: the door of the ward, once our pictures are there. Null: the old one. */
export const sharePicture = (at = process.env.FRONT_PHOTOS, here = built()): string | null => (shows(DOOR, at, here) && (ownPhotos(at, here) || place!.have.includes("share-home")) ? `${photoBase(at, here)}/share-home.jpg` : null);
/** The first of these that may be shown. */
export const firstOf = (...ids: PhotoId[]): PhotoId | null => ids.find((id) => shows(id)) ?? null;
