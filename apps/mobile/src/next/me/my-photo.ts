import { useQuery } from "@tanstack/react-query";

import { obj, strOr } from "@/admin/safe";
import { api, session } from "@/auth";
import { config } from "@/lib/config";
import { meCalls } from "@/next/api/me";
import { queryClient } from "@/api/queries";

/**
 * My own photo as a picture the kit can draw. The server gives it only to a signed in account, so it is fetched
 * with the sign in and kept in memory, never on the phone's disk.
 */
// Keys that start with "setup" are never written to the phone.
const KEY = ["setup", "my-photo"] as const;
async function asData(url: string): Promise<string | null> {
  const r = await fetch(url, { headers: await session.authHeaders() });
  if (!r.ok) return null;
  const blob = await r.blob();
  return new Promise((done) => {
    const f = new FileReader();
    f.onload = () => done(typeof f.result === "string" ? f.result : null);
    f.onerror = () => done(null);
    f.readAsDataURL(blob);
  });
}
export function useMyPhoto(id: string | undefined): string | null {
  const q = useQuery({
    queryKey: [...KEY, id ?? ""],
    queryFn: async () => {
      const all = obj(obj(await api.get<unknown>("/people/photos")).photos);
      const v = strOr(all[id!]);
      return v ? asData(`${config.apiUrl}/people/${encodeURIComponent(id!)}/photo?v=${encodeURIComponent(v)}`) : null;
    },
    enabled: !!id,
    staleTime: 60 * 60_000,
    retry: 1,
  });
  return q.data ?? null;
}
export async function savePhoto(id: string, p: { uri: string; base64: string | null }): Promise<void> {
  if (!p.base64) throw new Error("no picture");
  await meCalls.photo(id, p.base64);
  queryClient.setQueryData([...KEY, id], p.uri);
}
