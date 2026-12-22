import "server-only";
import { readFlags, type FlagStatus } from "@/lib/flags";
import { blockedList, loadMyBlocks, type BlocksRead } from "@/lib/access/blocks";
import { createClient } from "@/lib/supabase/server";
import { currentTestScope } from "@/lib/test-mode/server";

/**
 * What the signed-in shell needs on every page, read at the same time instead
 * of one after another: switched-off sections, the first-login details check,
 * the bell count, feature flags and test mode.
 */

export type DetailsDraft = {
  full_name: string;
  phone: string;
  city: string;
  state: string;
  country: string;
  qualification: string;
  institution: string;
  occupation: string;
};

export type ShellData = {
  blocked: string[];
  /** False when the student's switched-off sections could not be read: the layout must not guess. */
  blocksReady: boolean;
  /** Set when the first-login details form must show (prefilled). */
  details: DetailsDraft | null;
  unread: number;
  flags: Record<string, FlagStatus>;
  testScope: Awaited<ReturnType<typeof currentTestScope>>;
};

type Profile = { id: string; role: string; mobile_number?: string | null };

const DETAIL_COLS = "full_name, phone, city, state, country, qualification, institution, occupation, confirmed_at";

export async function loadShellData(profile: Profile): Promise<ShellData> {
  const student = profile.role === "student";
  const bell = student || profile.role === "alumni";
  const supabase = student || bell ? await createClient() : null;

  const [blocks, confirm, unread, flags, testScope] = await Promise.all([
    student ? loadMyBlocks(profile.id) : Promise.resolve<BlocksRead>({ ready: true, blocked: [] }),
    // Only whether the details were confirmed; the full row is read only when the form shows.
    student && supabase ? supabase.from("student_details").select("confirmed_at").eq("user_id", profile.id).maybeSingle() : Promise.resolve(null),
    bell && supabase
      ? Promise.resolve(supabase.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", profile.id).is("read_at", null)).then((r) => r.count ?? 0)
      : Promise.resolve(0),
    readFlags(),
    currentTestScope(),
  ]);

  let details: DetailsDraft | null = null;
  if (student && supabase && confirm) {
    // "No row yet" is not an error; a missing table is (then nobody is asked).
    const tableMissing = Boolean(confirm.error) && confirm.error?.code !== "PGRST116";
    if (!tableMissing && !confirm.data?.confirmed_at) {
      const [{ data: d }, { data: me }] = await Promise.all([
        supabase.from("student_details").select(DETAIL_COLS).eq("user_id", profile.id).maybeSingle(),
        supabase.from("profiles").select("name").eq("id", profile.id).maybeSingle(),
      ]);
      details = {
        full_name: d?.full_name ?? (me?.name as string | null) ?? "",
        phone: d?.phone ?? profile.mobile_number ?? "",
        city: d?.city ?? "",
        state: d?.state ?? "",
        country: d?.country ?? "India",
        qualification: d?.qualification ?? "",
        institution: d?.institution ?? "",
        occupation: d?.occupation ?? "",
      };
    }
  }
  return { blocked: blockedList(blocks), blocksReady: Array.isArray(blocks) ? true : blocks.ready, details, unread, flags, testScope };
}
