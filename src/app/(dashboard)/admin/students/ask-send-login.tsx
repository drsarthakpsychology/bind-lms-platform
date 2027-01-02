"use client";

import { Ask } from "../_v2/ask";

/** The one question before a login link goes out. */
export function AskSendLogin({ open, name, email, onSend, onClose }: { open: boolean; name: string; email: string; onSend: () => void; onClose: () => void }) {
  return <Ask open={open} title={`Email ${name || "this student"} a login link?`} body={`It goes to ${email}. Older links stop working. A password they already set stays.`} confirm="Send the link" onConfirm={onSend} onClose={onClose} />;
}
