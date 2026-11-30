import type { Assessment, Source } from "../types";

/** Careers and scope of practice for psychologists in India. Rules change; the note says where. */
const SRC: Source = { basis: ["MHCA 2017", "Textbook"], checkedBy: "Applied fields builder, against named sources", checkedOn: "2026-11-29", clinician: "pending" };

export const APPLIED_CAREER: Assessment[] = [
  {
    id: "assess-scope-of-practice",
    type: "assessment",
    title: "Careers and scope of practice for psychologists in India",
    aka: ["Scope of practice", "Who can do what", "Clinical psychologist registration", "RCI registration", "CRR", "Psychology careers India", "Counselling psychologist", "NCAHP"],
    topic: "law",
    oneLine: "Titles, tasks and settings depend on your training and registration; stay within your competence and check rules, which vary and change.",
    measures: "What psychologists with different training may do, and where they work",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Who can do what, in general",
        table: {
          head: ["Task", "Who", "Note"],
          rows: [
            ["Use the title clinical psychologist", "RCI-recognised qualification and registration", "An MA alone does not give the title"],
            ["Counselling and guidance", "Trained psychologists and counsellors", "No single national licence yet; employers set rules"],
            ["Psychological testing for diagnosis", "Clinical psychologists, within training", "Some tests are sold only to qualified users"],
            ["Disability certificate", "The authorised medical board", "Psychologists' reports are part of the evidence"],
            ["Prescribe or change medicines", "Doctors only", "Psychologists raise concerns with the prescriber"],
            ["Expert evidence in court", "Anyone qualified on the point", "Speak only within your expertise"],
          ],
        },
      },
      {
        title: "Career paths",
        table: {
          head: ["Path", "Typical settings", "Usual requirement"],
          rows: [
            ["Clinical", "Hospitals, medical colleges, district teams", "RCI-recognised training and registration"],
            ["Rehabilitation", "Disability centres, special schools", "RCI registration"],
            ["Counselling and school", "Schools, colleges, NGOs, helplines", "Master's degree and supervised practice"],
            ["Organisational", "HR, assessment, consulting, coaching", "Master's degree; employer decides"],
            ["Forensic", "Prisons, forensic labs, courts, child care homes", "Varies by post"],
            ["Health and community", "Hospitals, NGOs, national programmes", "Varies by post"],
            ["Sports", "National camps, academies, clubs", "Varies; sports science training helps"],
            ["Research and teaching", "Universities, institutes", "Postgraduate and doctoral degrees"],
          ],
        },
      },
    ],
    sections: [
      { title: "Rules that are changing", points: ["The route to clinical psychology is moving from the M.Phil to newer RCI-approved programmes; check RCI's current list", "A 2021 law on allied and healthcare professions lists psychologists other than clinical; its councils are still being set up", "RCI registration is renewed with continuing education; check current requirements", "State and employer rules differ, so read each job notice"] },
    ],
    useWhen: ["Choosing a course or job, setting up practice, or deciding whether a task is within your role"],
    cautions: ["Never change a client's medicine; raise it with the doctor", "Work within competence: refer custody, forensic or neuropsychological work you are not trained for", "For online work, know where the client is and agree an emergency plan"],
    more: [
      { title: "Common confusion", points: ["Counselling psychologist and clinical psychologist are different titles with different rules", "A clinic or shop licence is not a professional registration", "Under the MHCA, a clinical psychologist with a recognised qualification counts as a mental health professional"] },
    ],
    example: {
      title: "A new board outside the door",
      lines: [
        "Neha, MA Psychology, Indore, wants a board saying 'Clinical Psychologist'.",
        "She checks: the title needs an RCI-recognised qualification and registration, which she does not have.",
        "Her board says 'Counselling Psychologist (MA Psychology)', and she arranges regular supervision.",
        "She refers clients with psychosis, severe risk or test needs to the district team.",
      ],
    },
    links: { moduleId: "ethics-law", related: ["assess-law-mhca", "assess-brain-injury-rehab", "assess-law-rpwd"] },
    source: SRC,
    keywords: ["scope of practice", "career", "rci", "registration", "crr", "clinical psychologist", "counselling psychologist", "ncahp", "allied health", "prescribing", "disability certificate", "online counselling", "competence"],
  },
];
