/**
 * The posting rules a student agrees to before their first post in Doubts or
 * on the wall. Plain words taken from the code of conduct
 * (content/policies/code-of-conduct.md, sections 9.1 to 9.4). One copy: the
 * website shows it and the app gets it from the server.
 */
export const CONDUCT_TITLE = "Before you post";

export const CONDUCT_RULES: readonly string[] = [
  "Be kind and respectful to everyone.",
  "Never share anything that could show who a real client, patient or other person is.",
  "No harassment, bullying, or remarks about anyone's gender, caste, religion, background or looks.",
  "Do not record, screenshot or pass on sessions or materials.",
  "No ads, selling or spam.",
  "Breaking these rules can lead to a warning, removal from posting, or more.",
];

/** The full code of conduct on the website. */
export const CONDUCT_LINK = "/policies/code-of-conduct";

/** What a page or the app needs to show the rules step (the app contract's `Conduct`). */
export type ConductState = { accepted: boolean; title: string; rules: string[]; link: string };
