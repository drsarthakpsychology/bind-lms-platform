"use client";

import * as React from "react";
import { Eye, Loader2, MailCheck, PencilLine, Send, Type, WandSparkles } from "lucide-react";
import { UnsentWords } from "@/components/admin/unsent-words";
import { RichEditor } from "@/components/admin/rich-editor";
import { htmlToPlain, richToEmailHtml, sanitizeRich } from "@/lib/email/rich-html";
import { cleanDesignedHtml, type DesignedInput } from "@/lib/email/designed-html";
import { mergeVars, MERGE_FIELDS } from "@/lib/email/personal-plan";
import { DesignedFields, DesignedPreview, ModeToggle, type ComposeMode, type PreviewWidth } from "../forms/designed-parts";
import { sendCampaignEmail, sendTestCampaignEmail } from "./actions";
import { RecipientPicker } from "./recipient-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { useDraft } from "@/lib/hooks/use-draft";
import { cn } from "@/lib/utils";
import { campaignSummary } from "@/lib/email/campaign-summary";
import { toast } from "sonner";

const LOST = "Could not reach the server. Check your internet, then try again.";

export type ComposeTemplate = {
  id: string;
  label: string;
  defaultSubject: string;
  hint: string;
};

/**
 * The sent email's own colours (the same values as the email shell in
 * src/lib/email/templates.ts and rich-html.ts). An email cannot read the
 * site's design tokens and is always light, so these are fixed on purpose and
 * live only here: the blank email, the plain-text preview, and the paper
 * behind the preview. Ink on paper is 16.6:1. They never style the admin
 * screen itself.
 */
const EMAIL = { paper: "#FFF9F0", card: "#ffffff", ink: "#1a1a1a" } as const;

/** The starting point for a fully custom (blank) email: a minimal shell the admin edits. */
const BLANK_HTML = `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:${EMAIL.paper};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${EMAIL.paper};"><tr><td align="center" style="padding:32px 16px;">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
    <tr><td style="background:${EMAIL.card};border:2px solid ${EMAIL.ink};border-radius:10px;padding:32px;">
      <h1 style="margin:0 0 8px;font-size:20px;line-height:1.3;color:${EMAIL.ink};">Write your email here</h1>
      <p style="margin:0;font-size:15px;line-height:1.6;color:${EMAIL.ink};">Use inline styles for email-safe rendering.</p>
    </td></tr>
  </table>
</td></tr></table>
</body>
</html>`;

/** How a simple message is written. A designed (HTML) email is the other kind, chosen at the top. */
type Mode = "formatted" | "text";
const MODES: { id: Mode; label: string; hint: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "formatted", label: "Formatted", hint: "Headings, bold, lists and links with buttons. No code.", icon: WandSparkles },
  { id: "text", label: "Plain text", hint: "A simple text email, like a normal personal email.", icon: Type },
];

const whoOf = (emails: Iterable<string>) => Array.from(emails, (e) => e.trim().toLowerCase()).sort().join(",");

/**
 * The compose tab: three ways to write: Formatted (toolbar, no code), Plain
 * text, or your own HTML; plus ready-made templates. With a
 * LIVE visual preview (sandboxed iframe, so pasted markup can never run
 * scripts) before anything is sent. "Send test to me" verifies the exact
 * render in the admin's inbox; "Send to N" confirms the recipient list first.
 */
export function ComposeTab(props: ComposeProps) {
  // An email begun for one person is never shown in an email to another: each has its own draft and its own box.
  const to = whoOf(props.initialTo ?? []) || "new";
  return <Compose key={to} draftKey={`admin-email:${props.viewerId}:${to}`} {...props} />;
}

type ComposeProps = {
  /** Admin v2: plain sections with hairlines instead of boxes; the chosen template and mode are dark, lime is kept for Send. */
  v2?: boolean;
  /** Who is signed in: a draft belongs to one admin, also on a shared computer. */
  viewerId: string;
  adminEmail: string;
  templates: ComposeTemplate[];
  /** Pre-filled recipients (e.g. "Email" from a person's CRM page). */
  initialTo?: string[];
};

function Compose({
  draftKey,
  adminEmail,
  templates,
  initialTo = [],
  v2 = false,
}: ComposeProps & { draftKey: string }) {
  const [selected, setPicked] = React.useState<Set<string>>(() => new Set(initialTo));
  // The email is kept on this device until it is sent, with the people it is for. They are not ticked again:
  // when others (or nobody) are ticked on the way back, the words are offered and never put in the box by themselves.
  const [goesTo, setGoesTo] = React.useState(() => whoOf(initialTo));
  const setSelected = (next: Set<string>) => {
    setPicked(next);
    // With nobody ticked (all taken off, or sent) the words still belong to the last people.
    if (next.size) setGoesTo(whoOf(next));
  };
  const templateDraft = useDraft(`${draftKey}:template`, "", { goesTo });
  const subjectDraft = useDraft(`${draftKey}:subject`, "", { goesTo });
  const kindDraft = useDraft(`${draftKey}:kind`, "simple", { goesTo });
  const modeDraft = useDraft(`${draftKey}:mode`, "formatted", { goesTo });
  const htmlDraft = useDraft(`${draftKey}:html`, BLANK_HTML, { goesTo });
  const designTextDraft = useDraft(`${draftKey}:html-text`, "", { goesTo });
  const richDraft = useDraft(`${draftKey}:rich`, "", { goesTo });
  const textDraft = useDraft(`${draftKey}:text`, "", { goesTo });
  const drafts = [templateDraft, subjectDraft, kindDraft, modeDraft, htmlDraft, designTextDraft, richDraft, textDraft];
  const { value: templateId, setValue: setTemplateId } = templateDraft;
  const { value: subject, setValue: setSubject } = subjectDraft;
  const { setValue: setKind } = kindDraft;
  const kind: ComposeMode = kindDraft.value === "designed" ? "designed" : "simple";
  const { setValue: setMode } = modeDraft;
  const mode: Mode = modeDraft.value === "text" ? "text" : "formatted";
  const { value: rawHtml, setValue: setRawHtml } = htmlDraft;
  const { value: designText, setValue: setDesignText } = designTextDraft;
  const { value: rich, setValue: setRich, restored } = richDraft;
  const { value: text, setValue: setText } = textDraft;
  const [view, setView] = React.useState<PreviewWidth>("phone");
  const htmlRef = React.useRef<HTMLTextAreaElement>(null);
  const designed = kind === "designed";
  const cleaned = designed ? cleanDesignedHtml(rawHtml) : null;
  const designPayload = (): DesignedInput => ({ html: cleaned?.html ?? "", text: designText.trim() || null });
  const [editorKey, setEditorKey] = React.useState(0);
  // What actually goes out, per mode. Plain text sends no HTML at all.
  const html = designed ? "" : mode === "formatted" ? (rich.replace(/<[^>]*>/g, "").trim() ? richToEmailHtml(rich) : "") : "";
  const plain = designed ? "" : mode === "text" ? text : htmlToPlain(rich);
  const hasBody = designed ? Boolean(cleaned && !cleaned.error) : Boolean(html.trim() || plain.trim());
  // The designed preview is filled in for the first person picked (or a sample when nobody is).
  const firstPicked = Array.from(selected).sort()[0] ?? null;
  const sampleVars = mergeVars({ email: firstPicked ?? adminEmail, name: null });

  function insertField(key: string) {
    const el = htmlRef.current;
    const token = `{{${key}}}`;
    const start = el?.selectionStart ?? rawHtml.length;
    const end = el?.selectionEnd ?? rawHtml.length;
    setRawHtml(rawHtml.slice(0, start) + token + rawHtml.slice(end));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + token.length, start + token.length);
    });
  }

  const [testBusy, setTestBusy] = React.useState(false);
  const [testResult, setTestResult] = React.useState<{ ok: boolean; detail: string } | null>(null);
  const [sendBusy, setSendBusy] = React.useState(false);
  const [sendResult, setSendResult] = React.useState<{ ok: boolean; detail: string } | null>(null);
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  // The preview lags a beat behind typing so a long HTML paste doesn't stall
  // the editor (React's useDeferredValue, the textarea stays responsive).
  const previewHtml = React.useDeferredValue(
    designed
      ? ""
      : mode === "text"
      ? `<pre style="margin:0;padding:24px;font:15px/1.6 -apple-system,Segoe UI,Roboto,sans-serif;white-space:pre-wrap;color:${EMAIL.ink};background:${EMAIL.card}">${text.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</pre>`
      : html,
  );

  async function applyTemplate(id: string) {
    // A template takes the place of what is written: Undo brings every word back.
    const old = { templateId, subject, rawHtml, rich, text, kind };
    const wrote = Boolean(subject.trim() || text.trim() || htmlToPlain(rich).trim() || (designed && rawHtml !== BLANK_HTML));
    const replaced = () => {
      if (!wrote) return;
      toast("The template replaced what you wrote.", {
        duration: 10_000,
        action: {
          label: "Undo",
          onClick: () => {
            setTemplateId(old.templateId);
            setSubject(old.subject);
            setRawHtml(old.rawHtml);
            setRich(old.rich);
            setText(old.text);
            setKind(old.kind);
            setEditorKey((k) => k + 1);
          },
        },
      });
    };
    setTemplateId(id);
    setSendResult(null);
    if (!id) {
      setSubject("");
      setRawHtml(BLANK_HTML);
      setRich("");
      setText("");
      setEditorKey((k) => k + 1);
      return replaced();
    }
    const res = await fetch("/api/emails/seed", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ templateId: id }),
    }).catch(() => null);
    const data = res?.ok ? ((await res.json()) as { subject?: string; html?: string }) : null;
    if (data?.html) {
      // Templates are designed HTML emails, so they open in HTML mode.
      setSubject(data.subject ?? "");
      setRawHtml(data.html);
      setKind("designed");
      replaced();
    } else {
      setTemplateId(old.templateId);
      toast.error("That template did not load. Try again.");
    }
  }

  async function runTest() {
    if (testBusy) return;
    setTestBusy(true);
    setTestResult(null);
    const res = await sendTestCampaignEmail(
      designed ? { subject, html: "", designed: designPayload(), sampleEmail: firstPicked } : { subject, html, text: mode === "text" ? text : undefined },
    ).catch(() => ({ ok: false, error: LOST, detail: "" }));
    setTestBusy(false);
    setTestResult({ ok: res.ok, detail: res.error ?? res.detail });
  }

  async function runSend() {
    if (sendBusy) return;
    setSendBusy(true);
    setSendResult(null);
    const res = await sendCampaignEmail({
      subject,
      html,
      text: plain || undefined,
      recipientEmails: Array.from(selected),
      templateId: templateId || null,
      ...(designed ? { designed: designPayload() } : {}),
      // The connection dropped after the press: some may have gone, so never "send again" without a look.
    }).catch(() => ({ error: "The connection dropped. Some emails may have gone. Look in Sent before you send again.", sent: 0, failed: 0, results: [] }));
    setSendBusy(false);
    setConfirmOpen(false);
    setSendResult(
      res.error
        ? { ok: false, detail: res.error }
        : { ok: res.failed === 0, detail: campaignSummary(res.results) },
    );
    if (res.error === null && res.sent > 0) {
      setSelected(new Set());
      // All of it went: the words stay on the screen as before, but they are no longer a draft.
      // When some failed they stay a draft, so they can still be sent to the rest.
      if (res.failed === 0) for (const d of drafts) d.settle(d.value);
    }
  }

  return (
    <div className="space-y-6">
      <UnsentWords
        title="Use the words you wrote for somebody else?"
        parts={[
          { draft: templateDraft, quiet: true },
          { draft: subjectDraft, label: "Subject" },
          { draft: kindDraft, quiet: true },
          { draft: modeDraft, quiet: true },
          { draft: htmlDraft, label: "Designed email", show: htmlToPlain },
          { draft: designTextDraft, label: "Plain text" },
          { draft: richDraft, show: htmlToPlain },
          { draft: textDraft },
        ]}
        onChange={() => setEditorKey((k) => k + 1)}
      />
      {/* Template picker */}
      <div className={v2 ? "min-w-0" : "rounded-md border-2 border-border bg-card p-5"}>
        <h2 className={v2 ? "type-h3" : "flex items-center gap-2 text-base font-semibold"}>
          {v2 ? null : <PencilLine className="size-4 text-link" aria-hidden />} Start from a template
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => applyTemplate("")}
            className={cn(
              v2 ? "inline-flex min-h-11 items-center rounded-md border px-3 type-small font-semibold transition-colors lg:pointer-fine:min-h-9" : "rounded-md border-2 border-border px-3 py-1.5 text-small font-medium transition-colors",
              v2
                ? templateId === "" ? "border-foreground bg-foreground text-background" : "border-[var(--ds-card-line)] bg-background hover:bg-[var(--ds-tint)]"
                : templateId === "" ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground",
            )}
          >
            Blank
          </button>
          {templates.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => applyTemplate(t.id)}
              className={cn(
                v2 ? "inline-flex min-h-11 items-center rounded-md border px-3 text-left type-small font-semibold transition-colors lg:pointer-fine:min-h-9" : "rounded-md border-2 border-border px-3 py-1.5 text-small font-medium transition-colors",
                v2
                  ? templateId === t.id ? "border-foreground bg-foreground text-background" : "border-[var(--ds-card-line)] bg-background hover:bg-[var(--ds-tint)]"
                  : templateId === t.id ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        {templates.find((t) => t.id === templateId)?.hint ? (
          <p className={v2 ? "mt-2 type-small text-muted-foreground" : "mt-2 text-caption text-muted-foreground"}>{templates.find((t) => t.id === templateId)?.hint}</p>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Editor */}
        <div className="min-w-0 space-y-4">
          <ModeToggle mode={kind} onChange={setKind} />
          <div className="space-y-1.5">
            <Label htmlFor="campaign-subject">Subject</Label>
            <Input
              id="campaign-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              maxLength={200}
              placeholder="What this email is about"
            />
          </div>
          {designed ? (
            <>
              <DesignedFields
                idPrefix="campaign"
                html={rawHtml}
                onHtml={setRawHtml}
                text={designText}
                onText={setDesignText}
                cleaned={cleaned}
                htmlRef={htmlRef}
              />
              <div>
                <p className="mb-1.5 type-small font-semibold">Add each person&apos;s name</p>
                <div className="flex min-w-0 flex-wrap gap-2">
                  {MERGE_FIELDS.filter((f) => f.key !== "email").map((f) => (
                    <Button key={f.key} type="button" variant="outline" size="sm" onMouseDown={(e) => e.preventDefault()} onClick={() => insertField(f.key)}>
                      {f.label}
                    </Button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
          <div className="space-y-2">
            <span className="text-sm font-semibold">How do you want to write it?</span>
            <div role="radiogroup" aria-label="Email type" data-keep={v2 ? "" : undefined} className={v2 ? "grid grid-cols-2 gap-1 rounded-md border border-[var(--ds-card-line)] p-1" : "grid grid-cols-2 gap-1 rounded-xl border-2 border-foreground bg-card p-1"}>
              {MODES.map((m) => {
                const Icon = m.icon;
                const on = mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setMode(m.id)}
                    className={cn(
                      v2 ? "flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-[5px] px-1 type-small font-semibold transition-colors lg:pointer-fine:min-h-9" : "flex h-10 items-center justify-center gap-1.5 rounded-lg text-sm font-bold transition-colors",
                      v2
                        ? on ? "bg-foreground text-background" : "text-muted-foreground hover:bg-[var(--ds-tint)] hover:text-foreground"
                        : on ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground",
                    )}
                  >
                    <Icon className="size-4" aria-hidden /> {m.label}
                  </button>
                );
              })}
            </div>
            <p className={v2 ? "type-small text-muted-foreground" : "text-caption text-muted-foreground"}>{MODES.find((m) => m.id === mode)?.hint}</p>
          </div>
          {mode === "formatted" ? (
            <RichEditor key={`${editorKey}-${restored}`} initialHtml={rich ? sanitizeRich(rich) : ""} id="campaign-rich" onChange={setRich} ariaLabel="Email message" />
          ) : (
            <div className="space-y-1.5">
              <Label htmlFor="campaign-text">Message</Label>
              <Textarea
                id="campaign-text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={14}
                placeholder={"Hi,\n\nWrite your email here.\n\nWarmly,\nVIBHA School of Psychology"}
                className="w-full rounded-xl border-2 border-foreground bg-background px-3 py-2 text-sm leading-relaxed"
              />
            </div>
          )}

            </>
          )}

          {/* Recipients */}
          <div className={v2 ? "border-t border-[var(--ds-hairline)] pt-4" : "rounded-md border-2 border-border bg-card p-4"}>
            <h3 className={v2 ? "type-h3" : "flex items-center gap-2 text-small font-semibold"}>
              {v2 ? null : <MailCheck className="size-4 text-link" aria-hidden />} Recipients
            </h3>
            <div className="mt-3">
              <RecipientPicker selected={selected} onChange={setSelected} />
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="secondary" onClick={runTest} disabled={testBusy || !subject.trim() || !hasBody}>
              {testBusy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Eye className="size-4" aria-hidden />}
              {testBusy ? "Sending…" : "Send test to me"}
            </Button>
            <Button
              type="button"
              onClick={() => {
                setSendResult(null);
                setConfirmOpen(true);
              }}
              disabled={selected.size === 0 || !subject.trim() || !hasBody}
            >
              <Send className="size-4" aria-hidden />
              Send to {selected.size}
            </Button>
          </div>
          {testResult ? (
            <Alert variant={testResult.ok ? "warning" : "destructive"}>
              <AlertDescription>{testResult.detail}</AlertDescription>
            </Alert>
          ) : null}
          {sendResult ? (
            <Alert variant={sendResult.ok ? "warning" : "destructive"}>
              <AlertDescription>{sendResult.detail}</AlertDescription>
            </Alert>
          ) : null}
        </div>

        {/* Live preview: the whole point: verify before sending. */}
        {designed ? (
          <div className={cn("min-w-0 space-y-2", view === "desktop" && "lg:col-span-2")}>
            <DesignedPreview subject={subject} cleaned={cleaned} vars={sampleVars} view={view} onView={setView} />
            <p className="text-caption text-muted-foreground [overflow-wrap:anywhere]">
              {firstPicked ? `Shown for ${firstPicked}. ` : ""}
              {adminEmail ? `Test-sends go to ${adminEmail}.` : "Test-send is unavailable (no admin email on file)."}
            </p>
          </div>
        ) : (
        <div className="space-y-1.5">
          <Label className="flex items-center gap-1.5">
            <Eye className="size-3.5 text-muted-foreground" aria-hidden />
            Live preview
          </Label>
          <div className="overflow-hidden rounded-md border-2 border-border" style={{ backgroundColor: EMAIL.paper }}>
            <iframe
              title="Email preview"
              sandbox=""
              srcDoc={previewHtml}
              className="block h-[520px] w-full border-0"
            />
          </div>
          <p className="text-caption text-muted-foreground">
            {adminEmail ? `Test-sends go to ${adminEmail}.` : "Test-send is unavailable (no admin email on file)."}
          </p>
        </div>
        )}
      </div>

      {/* Confirm-before-send sheet */}
      <MobileBottomSheet
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Send this email?"
        description={`${designed ? "Designed email. " : ""}To ${selected.size} recipient${selected.size === 1 ? "" : "s"}: subject “${subject.trim() || "(no subject)"}”`}
        footer={
          <div className="flex flex-col gap-2">
            <Button type="button" onClick={runSend} disabled={sendBusy} className="w-full">
              {sendBusy && <Loader2 className="size-4 animate-spin" aria-hidden />}
              {sendBusy ? "Sending…" : `Send to ${selected.size} recipient${selected.size === 1 ? "" : "s"}`}
            </Button>
            <Button type="button" variant="outline" onClick={() => setConfirmOpen(false)} className="w-full" disabled={sendBusy}>
              Keep editing
            </Button>
          </div>
        }
      >
        <div className="max-h-56 space-y-1 overflow-y-auto">
          {Array.from(selected).sort().slice(0, 50).map((email) => (
            <p key={email} className="truncate text-small text-foreground [overflow-wrap:anywhere]">{email}</p>
          ))}
          {selected.size > 50 ? (
            <p className="text-caption text-muted-foreground">…and {selected.size - 50} more.</p>
          ) : null}
        </div>
      </MobileBottomSheet>
    </div>
  );
}
