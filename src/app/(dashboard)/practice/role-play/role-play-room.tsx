"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Send, Users } from "lucide-react";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

/**
 * The peer role-play chat room. Polls the thread every 2s (the person on the
 * other side types independently). No AI: the peer is the patient/clinician.
 */
export function RolePlayRoom({ sessionId, myRole, myId }: { sessionId: string; myRole: string; myId: string }) {
  const router = useRouter();
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [draft, setDraft] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  /** False until the thread has loaded once, so an old room does not open looking empty. */
  const [loaded, setLoaded] = React.useState(false);
  /** True while the thread cannot be reached, so "Opening" never hangs without a word. */
  const [unreachable, setUnreachable] = React.useState(false);
  const endRef = React.useRef<HTMLDivElement>(null);

  const load = React.useCallback(async () => {
    try {
      const res = await fetch(`/api/practice/roleplay/messages?sessionId=${sessionId}`);
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (!res.ok) {
        setUnreachable(true);
        return;
      }
      const j = (await res.json()) as { messages: Message[] };
      setMessages(j.messages);
      setLoaded(true);
      setUnreachable(false);
    } catch {
      // Transient: the next poll retries.
      setUnreachable(true);
    }
  }, [sessionId, router]);

  // Load the thread straight away, then poll it every 4s.
  React.useEffect(() => {
    const first = setTimeout(load, 0);
    const id = setInterval(load, 4000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [load]);

  // Keep the newest line in view (no glide for Reduce Motion).
  React.useEffect(() => {
    if (!messages.length) return;
    const calm = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    endRef.current?.scrollIntoView?.({ behavior: calm ? "auto" : "smooth", block: "nearest" });
  }, [messages.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (sending || !draft.trim()) return;
    setSending(true);
    setError(null);
    haptic("tap");
    try {
      const res = await fetch("/api/practice/roleplay/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, content: draft.trim() }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(j?.error ?? "That did not send. Your line is still here. Try again.");
        return;
      }
      setDraft("");
      haptic("success");
      await load(); // immediate refresh
    } catch {
      setError("Connection lost. Your line is still here. Try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <Link href="/practice/role-play" className="-ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 text-small font-semibold text-link hover:underline">
          <ArrowLeft className="size-4" aria-hidden /> All sessions
        </Link>
        <span className="flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-caption font-medium text-muted-foreground">
          <Users className="size-3.5" aria-hidden />
          You play the <span className="font-semibold">{myRole}</span>
        </span>
      </div>

      {/* thread: one scroll container per screen (T67): the page scrolls the
          whole thread instead of a bounded inner scroll. */}
      <div role="log" aria-label="Conversation" aria-live="polite" className="space-y-2 rounded-lg border-2 border-border bg-card p-4">
        {!loaded ? (
          <p className="py-10 text-center text-small text-muted-foreground">{unreachable ? "Cannot reach the room. Trying again." : "Opening the room"}</p>
        ) : messages.length === 0 ? (
          <p className="py-10 text-center text-small text-muted-foreground">
            No lines yet. Send the first one as the {myRole}.
          </p>
        ) : (
          messages.map((m) => {
            const mine = m.sender_id === myId;
            return (
              <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[85%] rounded-md border-2 border-border px-3 py-2 [overflow-wrap:anywhere]",
                    mine ? "bg-primary text-primary-foreground" : "bg-background",
                  )}
                >
                  <p className="text-small">
                    <span className="sr-only">{mine ? "You: " : "Classmate: "}</span>
                    {m.content}
                  </p>
                  <p className={cn("mt-1 text-caption", mine ? "text-primary-foreground/70" : "text-muted-foreground")}>
                    {new Date(m.created_at).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      {/* composer */}
      <form onSubmit={send} className="sticky bottom-[calc(var(--nav-h,0px)+0.5rem)] z-10 flex items-center gap-2 rounded-lg bg-background py-1 lg:bottom-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          aria-label={`Your line as the ${myRole}`}
          placeholder={`Speak as the ${myRole}`}
          enterKeyHint="send"
          autoComplete="off"
          maxLength={2000}
          className="min-h-11 min-w-0 flex-1 rounded-md border-2 border-border bg-background px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          type="submit"
          disabled={sending || !draft.trim()}
          className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-md border-2 border-border bg-primary px-4 py-2 text-small font-semibold text-primary-foreground hard-shadow-sm transition-transform active:translate-y-px disabled:opacity-50"
        >
          <Send className="size-4" aria-hidden />
          {sending ? "Sending" : "Send"}
        </button>
      </form>
      {error ? <p className="text-small text-destructive" role="alert">{error}</p> : null}
    </div>
  );
}
