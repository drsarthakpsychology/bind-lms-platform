"use client";

import * as React from "react";

import { RowItem } from "../../_v2/kit";
import { MoreMenu } from "../../_v2/more-menu";

/** One session of the day. Edit, cancel and remove open under the row from its three dots, so nothing is changed by a slip. */
export function SessionRow({ name, children, change }: { name: string; children: React.ReactNode; /** Absent: this admin only reads. */ change?: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  return (
    <RowItem>
      <div className="flex min-w-0 items-start gap-2">
        <div className="min-w-0 flex-1">{children}</div>
        {change ? <MoreMenu label={`More for ${name}`} items={[{ label: open ? "Close the changes" : "Change this session", onSelect: () => setOpen(!open) }]} /> : null}
      </div>
      {open ? <div className="flex min-w-0 flex-col gap-2">{change}</div> : null}
    </RowItem>
  );
}
