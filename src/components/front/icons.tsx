/** The few icons of the public front, drawn with one round pen. */
const pen = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const Chat = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" strokeWidth="2.3" {...pen}>
    <path d="M4 20l1.2-4A8.2 8.2 0 1 1 8.3 19z" />
    <path d="M8.6 10.6h6.8M8.6 13.9h4.2" />
  </svg>
);
export const Cross = () => (
  <svg viewBox="0 0 20 20" width="20" height="20" strokeWidth="2.6" {...pen}>
    <path d="M4 4l12 12M16 4L4 16" />
  </svg>
);
export const Tick = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 22 22" width="22" height="22" strokeWidth="3.6" {...pen}>
    <path d="M4 12l5 5L18 6" />
  </svg>
);
export const Lines = () => (
  <svg viewBox="0 0 22 22" width="22" height="22" strokeWidth="2.8" {...pen}>
    <path d="M3 6h16M3 11h16M3 16h10" />
  </svg>
);
export const Lens = () => (
  <svg viewBox="0 0 22 22" width="22" height="22" strokeWidth="2.8" {...pen}>
    <circle cx="9.500" cy="9.500" r="6" />
    <path d="M14 14l5 5" />
  </svg>
);
