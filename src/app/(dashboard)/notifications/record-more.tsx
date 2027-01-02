"use client";

import Link from "next/link";
import { MoreHorizontal } from "lucide-react";
import { quietButton } from "@/components/ds/parts";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

/** The three dots of a record: everything that is not the answer itself. */
export function AdminStudentMenu({ userId, name }: { userId: string; name: string | null }) {
  const first = name?.trim().split(/\s+/)[0] || "the student";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={quietButton} aria-label="More">
        <MoreHorizontal aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild className="min-h-11">
          <Link href={`/admin/students/${userId}`}>Open {first}’s page</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="min-h-11">
          <Link href={`/admin/students/${userId}?tab=messages`}>Message {first}</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
