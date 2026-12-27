/** The four icons of the public website: arrow, fold, tick, search. Everything else is a word. */
const pen = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "square", "aria-hidden": true } as const;

export const Arrow = () => <svg className="i" viewBox="0 0 20 20" width="20" height="20" {...pen}><path d="M3 10h13M11 4.500 16.500 10 11 15.500" /></svg>;
export const FoldMark = () => <svg className="i" viewBox="0 0 20 20" width="20" height="20" {...pen}><path d="M4.500 7.500 10 13l5.500-5.500" /></svg>;
export const Tick = () => <svg className="i" viewBox="0 0 20 20" width="20" height="20" {...pen}><path d="M3.500 10.500 8 15 16.500 5.500" /></svg>;
export const Lens = () => <svg className="i" viewBox="0 0 20 20" width="20" height="20" {...pen}><circle cx="8.500" cy="8.500" r="5.500" /><path d="M13 13l4.500 4.500" /></svg>;
