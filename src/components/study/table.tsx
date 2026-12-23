import * as React from "react";
import type { TableLook } from "@/lib/study/types";
import { cn } from "@/lib/utils";
import { Rich } from "./rich";

/**
 * A table in the notes. Wide screens: a plain ruled table (two separate lists
 * stay two lists). Phones: nothing scrolls sideways, and the shape follows
 * what the table says (lib/study/table-look.ts).
 */
export function StudyTable({ head, rows, look = "rows", v2 }: { head: string[]; rows: string[][]; look?: TableLook; v2: boolean }) {
  if (look === "lists") return <Lists head={head} rows={rows} v2={v2} />;
  return (
    <>
      <div className="sm:hidden">{look === "compare" ? <Compare head={head} rows={rows} v2={v2} /> : <Rows head={head} rows={rows} v2={v2} />}</div>
      <Wide head={head} rows={rows} v2={v2} />
    </>
  );
}

/** Two separate lists: one after the other on a phone, side by side when there is room. */
function Lists({ head, rows, v2 }: { head: string[]; rows: string[][]; v2: boolean }) {
  return (
    <div className={cn("grid gap-5 sm:grid-cols-2 sm:gap-8", v2 ? "border-y border-[var(--ds-hairline)] py-4" : "rounded-2xl border-2 border-foreground bg-card p-4")}>
      {head.map((h, j) => (
        <div key={j} className="min-w-0">
          <p className="font-bold">
            <Rich text={h} />
          </p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-base leading-snug marker:text-link">
            {rows.map((r, i) =>
              r[j]?.trim() ? (
                <li key={i}>
                  <Rich text={r[j]} />
                </li>
              ) : null,
            )}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Short cells side by side, fitting the width, so the columns can be compared. */
function Compare({ head, rows, v2 }: { head: string[]; rows: string[][]; v2: boolean }) {
  return (
    <div className={v2 ? undefined : "rounded-2xl border-2 border-foreground bg-card px-3 py-1"}>
      <table className="w-full table-fixed border-collapse text-left text-[0.9375rem] leading-snug [overflow-wrap:anywhere]">
        <thead>
          <tr className="border-b-[1.5px] border-foreground">
            {head.map((h, i) => (
              <th key={i} scope="col" className="py-2 pr-2.5 align-bottom text-sm font-semibold last:pr-0">
                <Rich text={h} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-[var(--ds-hairline)] align-top last:border-b-0">
              {r.map((c, j) => (
                <td key={j} className={cn("py-2.5 pr-2.5 last:pr-0", j === 0 && "font-semibold")}>
                  <Rich text={c} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** One block a row: the first cell is its heading, the rest sit under their column names. */
function Rows({ head, rows, v2 }: { head: string[]; rows: string[][]; v2: boolean }) {
  // A leading "#" column becomes a number in front of the title.
  const numbered = head[0]?.trim() === "#";
  const from = numbered ? 2 : 1;
  // With one column left, its name is said once above, not again on every row.
  const single = head.length - from === 1;
  return (
    <>
      {single ? (
        <p className="pb-1.5 text-sm font-semibold text-muted-foreground">
          <Rich text={head[from - 1]} /> · <Rich text={head[from]} />
        </p>
      ) : null}
      <div className={v2 ? "divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]" : "space-y-2"}>
        {rows.map((r, i) => (
          <div key={i} className={cn("text-base leading-snug", v2 ? "py-3" : "rounded-2xl border-2 border-foreground bg-card p-3")}>
            <p className="font-semibold">
              {numbered ? <span className="mr-1.5 text-muted-foreground tabular-nums">{r[0]}.</span> : null}
              <Rich text={(numbered ? r[1] : r[0]) ?? ""} />
            </p>
            {single ? (
              <p className="mt-1">
                <Rich text={r[from] ?? ""} />
              </p>
            ) : (
              <dl className="mt-1.5 space-y-1.5">
                {r.slice(from).map((c, j) =>
                  c.trim() ? (
                    <div key={j}>
                      <dt className={v2 ? "type-caption text-muted-foreground" : "text-xs font-semibold text-link"}>
                        <Rich text={head[j + from] ?? ""} />
                      </dt>
                      <dd>
                        <Rich text={c} />
                      </dd>
                    </div>
                  ) : null,
                )}
              </dl>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

function Wide({ head, rows, v2 }: { head: string[]; rows: string[][]; v2: boolean }) {
  return (
    <div className={cn("hidden overflow-x-auto sm:block", !v2 && "-mx-1 rounded-2xl border-2 border-foreground bg-card")}>
      <table className={cn("w-full min-w-[34rem] border-collapse text-left leading-snug", v2 ? "text-[0.9375rem]" : "text-[0.92rem]")}>
        <thead>
          <tr className={v2 ? "border-b-[1.5px] border-foreground" : "bg-foreground text-background"}>
            {head.map((h, i) => (
              <th key={i} scope="col" className={cn("align-bottom font-semibold", v2 ? "py-2.5 pr-4 type-small text-muted-foreground" : "px-3 py-2.5")}>
                <Rich text={h} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={cn("align-top", v2 ? "border-b border-[var(--ds-hairline)]" : "border-t-2 border-foreground/15 odd:bg-background/60")}>
              {r.map((c, j) => (
                <td key={j} className={cn(v2 ? "py-2.5 pr-4" : "px-3 py-2.5", j === 0 && "font-semibold")}>
                  <Rich text={c} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
