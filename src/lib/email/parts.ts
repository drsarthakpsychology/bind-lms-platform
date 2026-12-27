import type { EmailPart } from "@/lib/app-api/contract";
import { escapeHtml, safeHref } from "./rich-html";
import { unknownDesignedFields } from "./designed-html";
import { MERGE_FIELDS } from "./personal-plan";

/**
 * A designed email built from ready parts (heading, text, picture, button), in
 * the look every VIBHA email has. {{name}} and {{first_name}} stay as they are
 * and are filled for each person when it is sent (designed-html.ts). Pure.
 */
const FONT = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1a1a1a;";
const words = (t: string) => escapeHtml(t.trim()).replace(/\n/g, "<br>");

function partHtml(p: EmailPart): string {
  if (p.kind === "heading") return `<h2 style="margin:0 0 12px;font-size:22px;line-height:1.3;${FONT}">${words(p.text)}</h2>`;
  if (p.kind === "text") return p.text.trim().split(/\n{2,}/).map((x) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.6;${FONT}">${words(x)}</p>`).join("");
  if (p.kind === "picture") return `<p style="margin:0 0 16px;"><img src="${escapeHtml(p.url.trim())}" alt="${escapeHtml((p.alt ?? "").trim())}" width="544" style="display:block;width:100%;max-width:544px;height:auto;border:0;border-radius:8px;"></p>`;
  return `<p style="margin:8px 0 18px;"><a href="${escapeHtml(safeHref(p.url) ?? "#")}" style="display:inline-block;padding:14px 24px;border-radius:999px;background:#1a1a1a;color:#ffffff;font-size:16px;font-weight:bold;text-decoration:none;">${words(p.label)}</a></p>`;
}

export function partsToHtml(parts: readonly EmailPart[]): string {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;padding:0;background:#FFF9F0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FFF9F0;"><tr><td align="center" style="padding:28px 12px;"><table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;"><tr><td style="padding:0 0 12px;font-size:13px;font-weight:bold;letter-spacing:.08em;${FONT}">VIBHA SCHOOL OF PSYCHOLOGY</td></tr><tr><td style="background:#ffffff;border:2px solid #1a1a1a;border-radius:10px;padding:26px;">${parts.map(partHtml).join("")}</td></tr></table></td></tr></table></body></html>`;
}

/** What is still wrong, in his words. Empty: it can be sent. */
export function partProblems(subject: string, parts: readonly EmailPart[]): string[] {
  const out: string[] = [];
  const n: Record<string, number> = {};
  if (!subject.trim()) out.push("The email has no subject.");
  if (!parts.length) out.push("The email is empty.");
  for (const p of parts) {
    n[p.kind] = (n[p.kind] ?? 0) + 1;
    if ((p.kind === "heading" || p.kind === "text") && !p.text.trim()) out.push(`${p.kind === "heading" ? "Heading" : "Text"} ${n[p.kind]} is empty.`);
    if (p.kind === "picture" && !/^https:\/\/\S+$/.test(p.url.trim())) out.push(`Picture ${n[p.kind]} has no address that starts with https.`);
    if (p.kind === "button") {
      if (!p.label.trim()) out.push(`Button ${n[p.kind]} has no words.`);
      if (!/^(https?:\/\/|mailto:)\S+$/i.test(p.url.trim())) out.push(`Button ${n[p.kind]} has no link.`);
    }
  }
  const text = [subject, ...parts.map((p) => ("text" in p ? p.text : "label" in p ? p.label : ""))].join("\n");
  return [...out, ...fieldProblems(text)];
}

const known = MERGE_FIELDS.map((f) => f.key as string);
export const fieldProblems = (text: string): string[] => unknownDesignedFields(text, known).map((f) => `{{${f}}} is not known. Use {{first_name}} or {{name}}.`);
