import { useQuery } from "@tanstack/react-query";

import type { CollegeAddBody, CollegeChange, CollegePage, CollegePasteBody, CollegePasted, Colleges, CrmWeek } from "@/api/contract-crm";
import { api } from "@/auth";

/** Colleges, and the numbers of a week. In the build with invented people `src/next/mock/crm.ts` answers. The people themselves are in ./students.ts. */
const enc = encodeURIComponent;
export const useColleges = () => useQuery({ queryKey: ["next", "crm", "colleges"], queryFn: () => api.get<Colleges>("/admin/colleges"), staleTime: 20_000 });
export const useCollege = (id: string) => useQuery({ queryKey: ["next", "crm", "college", id], enabled: !!id, queryFn: () => api.get<CollegePage>(`/admin/colleges/${enc(id)}`), staleTime: 20_000 });
export const useCrmWeek = (back: number) => useQuery({ queryKey: ["next", "crm", "week", back], queryFn: () => api.get<CrmWeek>("/admin/crm-week", { query: { back: String(back) } }), staleTime: 60_000 });

export const crmApi = {
  add: (b: CollegeAddBody) => api.post<{ id: string }>("/admin/colleges", b),
  change: (id: string, b: CollegeChange) => api.post<{ saved: true }>(`/admin/colleges/${enc(id)}`, b),
  remove: (id: string) => api.del<{ deleted: true }>(`/admin/colleges/${enc(id)}`),
  paste: (b: CollegePasteBody) => api.post<CollegePasted>("/admin/colleges/paste", b),
};
