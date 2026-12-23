"use client";

import * as React from "react";
import { Popover } from "radix-ui";

/**
 * A key word in the notes. Tap it (or rest the mouse on it) to see its short
 * meaning; tap again, tap away or press Escape to close it. The text around it
 * never moves. Drawn as a span so a long term can still wrap over two lines.
 */
export function KeyWord({ word, means }: { word: string; means: string }) {
  const [pinned, setPinned] = React.useState(false);
  const [hover, setHover] = React.useState(false);
  const ref = React.useRef<HTMLSpanElement>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const open = pinned || hover;
  const id = React.useId();
  const soon = (on: boolean) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setHover(on), 140);
  };
  const close = () => {
    clearTimeout(timer.current);
    setPinned(false);
    setHover(false);
  };
  const toggle = () => (pinned ? close() : setPinned(true));

  return (
    <Popover.Root open={open} onOpenChange={(o) => !o && close()}>
      <Popover.Anchor asChild>
        <span
          ref={ref}
          role="button"
          tabIndex={0}
          aria-expanded={open}
          aria-describedby={open ? id : undefined}
          onClick={toggle}
          onKeyDown={(e) => {
            if (e.key !== "Enter" && e.key !== " ") return;
            e.preventDefault();
            toggle();
          }}
          onPointerEnter={soon(true)}
          onPointerLeave={soon(false)}
          className="cursor-help rounded-[3px] font-semibold underline decoration-link decoration-dotted decoration-2 underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {word}
        </span>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          id={id}
          role="tooltip"
          side="top"
          sideOffset={6}
          collisionPadding={16}
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            // The word itself opens and closes it.
            if (ref.current?.contains(e.target as Node)) e.preventDefault();
          }}
          onPointerEnter={soon(true)}
          onPointerLeave={soon(false)}
          className="z-50 max-w-[min(20rem,calc(100vw-2rem))] rounded-[var(--ds-radius,10px)] border-[1.5px] border-foreground bg-card px-4 py-3 text-base leading-snug text-card-foreground"
        >
          <span className="block font-bold">{word}</span>
          <span className="mt-0.5 block">{means}</span>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
