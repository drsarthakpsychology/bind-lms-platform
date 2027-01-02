import * as React from "react";

import { useForms, type FormRow } from "@/next/api/messages";
import { Badge, Button, Empty, FilterButton, Load, open, Panel, Row, Rows, Screen, Search, Showing } from "@/next/kit";
import { count, Small, useCanSend } from "./parts";
import { ago } from "./talks";

export function formsNews(items: FormRow[] | undefined): string | undefined {
  if (!items) return undefined;
  const fresh = items.reduce((n, f) => n + f.fresh, 0);
  if (fresh) return count(fresh, "new answer");
  const on = items.filter((f) => f.open).length;
  return on ? `${count(on, "form")} ${on === 1 ? "is" : "are"} open` : "No form is open";
}

type Show = "all" | "open" | "closed";
const SHOW: { id: Show; title: string }[] = [
  { id: "all", title: "All forms" },
  { id: "open", title: "Open forms" },
  { id: "closed", title: "Closed forms" },
];
/** Find a form. In the third tab of Messages, and on its own page. */
export function useFormsList(on: boolean) {
  const q = useForms();
  const [find, setFind] = React.useState("");
  const [show, setShow] = React.useState<Show>("all");
  const [filter, setFilter] = React.useState(false);
  const w = find.trim().toLowerCase();
  const all = q.data?.items ?? [];
  const rows = [...all].filter((f) => (show === "all" || f.open === (show === "open")) && (!w || f.title.toLowerCase().includes(w))).sort((a, b) => Number(b.open) - Number(a.open) || b.fresh - a.fresh || b.updatedAt.localeCompare(a.updatedAt));
  const clear = () => {
    setFind("");
    setShow("all");
  };
  const list = (head?: React.ReactNode) => (
    <>
      <Rows
        data={on ? rows : []}
        keyOf={(f) => f.id}
        head={
          <>
            {head}
            <Load q={q} skeleton="rows" what="the forms">
              {() => (
                <>
                  {all.length > 3 ? <Search value={find} onChange={setFind} hint="Name of a form" side={<FilterButton on={show === "all" ? 0 : 1} onPress={() => setFilter(true)} />} /> : null}
                  {show !== "all" ? <Showing onClear={clear}>{`Showing ${show} forms`}</Showing> : null}
                  {!all.length ? (
                    <Empty title="No forms yet">
                      Make one and share its link. The answers come here.
                    </Empty>
                  ) : !rows.length ? (
                    <Empty title={w ? `No form is called ${find.trim()}` : `No ${show} forms`} pose={null} button="Show all" onPress={clear} />
                  ) : null}
                </>
              )}
            </Load>
          </>
        }
        row={(f) => (
          <Row
            icon="list"
            title={f.title}
            sub={f.responses ? `${count(f.responses, "answer")}, last one ${ago(f.updatedAt)}` : "No answers yet"}
            more={f.fresh ? <Badge tone="word" icon="plus">{`${f.fresh} new`}</Badge> : <Small icon={f.open ? "check" : "lock"} tone={f.open ? "good" : "soft"}>{f.open ? "Open" : "Closed"}</Small>}
            to={`/admin/form/${encodeURIComponent(f.id)}`}
            testID={`form-${f.id}`}
          />
        )}
      />
      <Panel open={filter} onClose={() => setFilter(false)} title="Which forms?">
        {SHOW.map((s) => (
          <Row key={s.id} title={s.title} picked={show === s.id} grow={false} onPress={() => (setShow(s.id), setFilter(false))} />
        ))}
      </Panel>
    </>
  );
  return { q, list };
}

export function FormsPage() {
  const { q, list } = useFormsList(true);
  const write = useCanSend();
  return (
    <Screen
      title="Forms"
      under={formsNews(q.data?.items)}
      back="/admin/messages"
      onRefresh={q.refetch}
      dock={
        write ? (
          <Button icon="plus" onPress={() => open("/admin/forms/edit")} testID="form-new">
            New form
          </Button>
        ) : undefined
      }
      list={list()}
      testID="forms"
    />
  );
}
