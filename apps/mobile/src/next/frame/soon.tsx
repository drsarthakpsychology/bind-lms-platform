import * as React from "react";

import { Row, Screen, T } from "@/next/kit";
import { ROUTES, routeAt } from "@/next/nav/routes";

/** The place of a page that is still being built: its title, its one job, and the pages behind it, so links work from day one. */
export function Soon({ at }: { at: string }) {
  const r = routeAt(at);
  const next = ROUTES.filter((x) => x.back === at && !x.tab);
  const link = (to: string) => to.replace(/\[[^\]]+\]/g, "sample");
  return (
    <Screen title={r?.title ?? "Soon"} back={r?.tab ? undefined : (r?.back ?? true)} testID={`page-${at}`}>
      <T tone="soft">{r?.job ?? "This page is being built."}</T>
      {next.map((n) => (
        <Row key={n.at} icon="next" title={n.title} sub={n.job} to={link(n.at)} />
      ))}
    </Screen>
  );
}
