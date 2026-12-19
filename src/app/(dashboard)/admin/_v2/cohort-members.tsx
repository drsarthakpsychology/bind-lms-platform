"use client";

import * as React from "react";
import Link from "next/link";

import { ListFinder, useListFind } from "@/components/admin/list-finder";
import { byName, type FindChip } from "@/lib/admin/find";
import { cn } from "@/lib/utils";
import type { CohortMemberV2 } from "./cohorts";
import { Empty, RowItem, Rows, Status, Tag, nameLink, table } from "./kit";

/**
 * A cohort's members with the shared finder: search by name, roll or email,
 * and chips for what needs a look (details pending, lectures only, and each
 * account state that is in use). Client part of CohortMembersV2.
 */

const person = (m: CohortMemberV2) => ({ name: m.name, roll: m.roll, email: m.email });
const th = (extra?: string) => cn(table.th, "top-[calc(var(--top-h)+var(--finder-h,0px))]", extra);
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Everyone, details pending, lectures only, then one chip per account state that is not the healthy one (up to three). */
export function memberChips(members: readonly CohortMemberV2[]): FindChip<CohortMemberV2>[] {
  const chips: FindChip<CohortMemberV2>[] = [{ id: "all", label: "Everyone" }];
  if (members.some((m) => m.detailsPending)) chips.push({ id: "details", label: "Details pending", test: (m) => m.detailsPending });
  const scopes = new Set(members.map((m) => m.scope));
  if (scopes.size > 1 && scopes.has("Lectures only")) chips.push({ id: "lectures", label: "Lectures only", test: (m) => m.scope === "Lectures only" });
  const states = [...new Set(members.filter((m) => m.account && m.account.tone !== "ok").map((m) => m.account!.label))].sort().slice(0, 3);
  for (const label of states) chips.push({ id: slug(label), label, test: (m) => m.account?.label === label });
  return chips;
}

/** A short list needs no finder; it would only add buttons. */
export const FINDER_FROM = 9;

export function CohortMembersList({ members, find: findFirst, finderFrom = FINDER_FROM }: { members: CohortMemberV2[]; find?: { query?: string | null; chip?: string | null }; finderFrom?: number }) {
  const sorted = React.useMemo(() => [...members].sort(byName), [members]);
  const chips = React.useMemo(() => memberChips(members), [members]);
  const find = useListFind({ items: sorted, person, chips, defaultChip: "all", initial: findFirst });
  if (!members.length) return <Empty>Nobody here yet.</Empty>;
  const rows = find.rows;
  return (
    <section aria-label="Members" className="flex min-w-0 flex-col gap-2">
      {members.length >= finderFrom ? <ListFinder {...find.bar} label="Find by name, roll or email" sticky noun={{ one: "member", many: "members" }} /> : null}
      {rows.length ? (
        <>
          <table className={cn(table.root, "hidden md:table")}>
            <thead>
              <tr>
                <th scope="col" className={th()}>Name</th>
                <th scope="col" className={th()}>Roll no.</th>
                <th scope="col" className={th()}>Account</th>
                <th scope="col" className={th()}>Access</th>
                <th scope="col" className={th()}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.id} className={table.tr}>
                  <td className={table.td}>
                    <Link href={`/admin/students/${m.id}`} className={nameLink}>{m.name}</Link>
                    <span className="block text-muted-foreground [overflow-wrap:anywhere]">{m.email}</span>
                  </td>
                  <td className={cn(table.td, "whitespace-nowrap type-num")}>{m.roll ?? <span className="text-muted-foreground">None</span>}</td>
                  <td className={table.td}>{m.account ? <Status tone={m.account.tone}>{m.account.label}</Status> : null}</td>
                  <td className={table.td}>
                    <span className="flex flex-wrap gap-1">
                      <Tag>{m.scope}</Tag>
                      {m.detailsPending ? <Tag tone="warn">Details pending</Tag> : null}
                    </span>
                  </td>
                  <td className={cn(table.td, "text-right")}>{m.actions}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Rows className="md:hidden">
            {rows.map((m) => (
              <RowItem key={m.id}>
                <Link href={`/admin/students/${m.id}`} className={`${nameLink} flex min-h-11 flex-col justify-center type-body`}>
                  {m.name}
                  <span className="type-small font-normal text-muted-foreground">{m.roll ? `${m.roll} · ` : ""}{m.email}</span>
                </Link>
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  {m.account ? <Status tone={m.account.tone}>{m.account.label}</Status> : null}
                  <Tag>{m.scope}</Tag>
                  {m.detailsPending ? <Tag tone="warn">Details pending</Tag> : null}
                </span>
                {m.actions}
              </RowItem>
            ))}
          </Rows>
        </>
      ) : (
        <Empty>
          No member matches.{" "}
          <button type="button" onClick={find.clear} className="font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:underline">
            Show everyone
          </button>
        </Empty>
      )}
    </section>
  );
}
