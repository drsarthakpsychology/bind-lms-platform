/** The name of a place in the syllabus: "Anxiety & panic" stands at #anxiety-and-panic. */
export const slugOf = (x: string) => x.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
