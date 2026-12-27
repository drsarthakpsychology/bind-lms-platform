import type { Conduct } from "@/api/contract";

/**
 * The rules when the server's copy could not be fetched at the moment of
 * posting (no internet for a moment): the step is never skipped. The same
 * words as src/lib/wall/conduct-rules.ts on the website.
 */
export const FALLBACK_CONDUCT: Conduct = {
  accepted: false,
  title: "Before you post",
  rules: [
    "Be kind and respectful to everyone.",
    "Never share anything that could show who a real client, patient or other person is.",
    "No harassment, bullying, or remarks about anyone's gender, caste, religion, background or looks.",
    "Do not record, screenshot or pass on sessions or materials.",
    "No ads, selling or spam.",
    "Breaking these rules can lead to a warning, removal from posting, or more.",
  ],
  link: "/policies/code-of-conduct",
};
