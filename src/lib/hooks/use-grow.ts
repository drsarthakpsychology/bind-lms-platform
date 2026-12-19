"use client";

import * as React from "react";

/**
 * A text box that grows with what is typed. The box's own CSS does it where
 * the browser can (`field-sizing: content`); this sets the height by hand in
 * browsers that cannot (Firefox, older Safari). The class decides the
 * smallest and largest size (min-h, max-h).
 *
 *   const ref = useGrow(value);
 *   <textarea ref={ref} value={value} className="[field-sizing:content] min-h-24 max-h-[60vh] resize-none" />
 *
 * `shown`: pass it when the box is not always on screen, so it is sized when it appears.
 */
export function useGrow(value: string, shown: boolean = true): React.RefObject<HTMLTextAreaElement | null> {
  const ref = React.useRef<HTMLTextAreaElement>(null);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !shown) return;
    if (typeof CSS !== "undefined" && CSS.supports?.("field-sizing", "content")) return;
    el.style.height = "auto";
    // The border is outside scrollHeight; without it the last line is cut by a pixel or two.
    el.style.height = `${el.scrollHeight + (el.offsetHeight - el.clientHeight)}px`;
  }, [value, shown]);
  return ref;
}
