import { useQuery } from "@tanstack/react-query";
import * as React from "react";
import { Image, View } from "react-native";

import type { PeoplePhotos } from "@/api/contract";
import { queryClient } from "@/api/queries";
import { api, session, useSession } from "@/auth";
import { T } from "@/ds";
import { config } from "@/lib/config";
import { initials } from "@/screens/me/parts";
import { fonts, useTheme } from "@/theme";

/** Which people have a photo this account may see (person id to version). One read, shared by every picture. */
const KEY = ["people-photos"] as const;
const MIN = 60_000;

function usePhotoIndex(): Record<string, string> {
  const ready = useSession((s) => s.phase === "ready" && !!s.me);
  const q = useQuery({ queryKey: KEY, queryFn: async () => (await api.get<PeoplePhotos>("/people/photos"))?.photos ?? {}, enabled: ready, staleTime: 10 * MIN, retry: 1 });
  return q.data ?? {};
}

export function usePhotoVersion(id: string | null | undefined): string | null {
  const all = usePhotoIndex();
  return id ? (all[id] ?? null) : null;
}

/** A photo was just saved: show it everywhere at once. */
export function photoSaved(id: string, version: string): void {
  queryClient.setQueryData<Record<string, string>>(KEY, (now) => ({ ...now, [id]: version }));
}

export const photoUri = (id: string, version: string, small: boolean) => `${config.apiUrl}/people/${encodeURIComponent(id)}/photo?v=${version}${small ? "&s=1" : ""}`;

/** The picture itself, over whatever stands in for it; nothing until it can load. */
function Picture({ id, version, size }: { id: string; version: string; size: number }) {
  const [headers, setHeaders] = React.useState<Record<string, string> | null>(null);
  const [broken, setBroken] = React.useState(false);
  React.useEffect(() => {
    let live = true;
    void session.authHeaders().then((h) => live && setHeaders(h), () => undefined);
    return () => {
      live = false;
    };
  }, []);
  if (!headers || broken) return null;
  return <Image testID={`photo-${id}`} source={{ uri: photoUri(id, version, size <= 64), headers }} onError={() => setBroken(true)} style={{ position: "absolute", width: size, height: size, borderRadius: size / 2 }} resizeMode="cover" fadeDuration={120} />;
}

/**
 * A person's photo in a circle, or their initials. The name is always written
 * beside it, so screen readers skip it. `onlyPhoto`: nothing at all when there
 * is no photo (dense lists).
 */
export function PersonPhoto({ id, name, size = 36, onField, onlyPhoto }: { id: string | null | undefined; name: string | null | undefined; size?: number; onField?: boolean; onlyPhoto?: boolean }) {
  const c = useTheme();
  const version = usePhotoVersion(id);
  if (onlyPhoto && !version) return null;
  const a = c.areas.me;
  return (
    <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: size, height: size, borderRadius: size / 2, overflow: "hidden", backgroundColor: onField ? c.fieldTint : a.wash, alignItems: "center", justifyContent: "center" }}>
      <T maxFontSizeMultiplier={1.1} style={{ fontFamily: fonts.display, fontSize: Math.round(size * 0.38), lineHeight: Math.round(size * 0.46), color: onField ? c.onField : a.deep }}>
        {initials(name) || "V"}
      </T>
      {id && version ? <Picture key={version} id={id} version={version} size={size} /> : null}
    </View>
  );
}
