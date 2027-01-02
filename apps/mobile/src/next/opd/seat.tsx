import * as React from "react";

import { opd, useSeats, type Slot } from "@/next/api/opd";
import { Button, Card, Empty, FilterButton, goBack, Group, Load, Notice, Panel, Row, Screen, Search, Showing, T, Tick, Ticks } from "@/next/kit";
import { todayOf, useClock } from "./clock";
import { act, Face, useBatchTop } from "./parts";
import { MoveBody } from "./sheets";
import { count, first, list, plus, short, weekday, whoFits, type Fit } from "./words";

/** Choose who takes a free place. With `who` alone it is the other way round: which day for this person. */
export function SeatPage({ date, half, who: ids }: { date?: string; half?: string; who?: string }) {
  const who = ids?.split(",")[0];
  if (who && !date) return <DayForOne who={who} />;
  return <Fill to={{ date: date ?? "", half: half === "evening" ? "evening" : "morning" }} />;
}

function DayForOne({ who }: { who: string }) {
  const q = useSeats();
  const p = q.data?.people.find((x) => x.id === who);
  return (
    <Screen title={p ? `Which day for ${first(p.name)}?` : "Which day?"} back="/admin/opd" under={p ? `${p.done} of ${p.need} cases${p.asked && p.asked !== "either" ? `, asked for the ${p.asked}` : ""}` : undefined} testID="page-seat">
      <Load q={q} skeleton="card" what="the free days">
        {() => (p ? <MoveBody userId={p.id} name={p.name} from={null} mates={[]} done={() => goBack("/admin/opd")} /> : <Empty title="This student is not doing OPD" button="Back" onPress={() => goBack("/admin/opd")} />)}
      </Load>
    </Screen>
  );
}

const WANT = ["Behind on cases", "No OPD that week", "Asked for this time"] as const;
function Fill({ to }: { to: Slot }) {
  const q = useSeats();
  const today = todayOf(useClock());
  const top = useBatchTop();
  const [find, setFind] = React.useState("");
  const [on, setOn] = React.useState<string[] | null>(null);
  const [flip, setFlip] = React.useState<string[]>([]);
  const [filter, setFilter] = React.useState<string[]>([]);
  const [wish, setWish] = React.useState<string[]>([]);
  const [panel, setPanel] = React.useState(false);
  const [more, setMore] = React.useState(false);
  const all = q.data;
  const s = all?.sessions.find((x) => x.date === to.date && x.half === to.half);
  const free = s ? Math.max(0, s.seats - s.people.length) : 0;
  const fits = React.useMemo(() => (all && s ? whoFits(to, all, today) : { can: [], cannot: [] }), [all, s, to, today]);
  const name = (id: string) => fits.can.find((c) => c.p.id === id)?.p ?? all?.people.find((p) => p.id === id);
  const picked = on ?? (fits.can[0] ? [fits.can[0].p.id] : []);
  const f = find.trim().toLowerCase();
  const passes = (c: Fit) => (!f || c.p.name.toLowerCase().includes(f)) && filter.every((w) => (w === WANT[0] ? c.p.behind : w === WANT[1] ? !c.p.days.some((d) => d.date >= plus(to.date, -6) && d.date <= plus(to.date, 6)) : c.p.asked === to.half));
  const best = fits.can[0];
  const rest = fits.can.slice(1).filter(passes);
  const shown = f || more ? rest : rest.slice(0, 10);
  const toggle = (id: string) => setOn(picked.includes(id) ? picked.filter((x) => x !== id) : free === 1 ? [id] : [...picked, id]);
  const names = picked.map((id) => first(name(id)?.name ?? ""));
  const mates = picked.flatMap((id) => name(id)?.partners ?? []).filter((id) => !picked.includes(id) && fits.can.some((c) => c.p.id === id));
  const insteadOf = (id: string) => {
    const c = fits.can.find((x) => x.p.id === id);
    const day = c?.p.movable[0] ?? null;
    const normal = c?.instead ?? null;
    return flip.includes(id) ? (normal ? null : day) : normal;
  };
  const go = () => {
    const instead = Object.fromEntries(picked.map((id) => [id, insteadOf(id)]).filter((x): x is [string, string] => !!x[1]));
    goBack("/admin/opd");
    act({ policy: "opd.give", word: `${list(names)} ${names.length > 1 ? "come" : "comes"} ${short(to.date)}`, note: `${names.length > 1 ? "They are" : `${names[0]} is`} told`, run: () => opd.give(picked, to, instead), changes: "opd.giveSeat" });
  };
  const tick = (c: Fit) => ({ id: c.p.id, title: c.p.name, sub: c.why, lead: <Face name={c.p.name} photo={c.p.photo} size={36} />, off: !picked.includes(c.p.id) && picked.length >= Math.max(1, free) && free > 1 });
  const bad = picked.length > free;
  return (
    <Screen
      title={`Who comes ${weekday(to.date)} ${to.half}?`}
      over={short(to.date)}
      under={all ? (s ? `${free === 1 ? "1 seat is" : `${free} seats are`} free${s.people.length ? `. ${list(s.people.map((p) => first(p.name)))} come already` : ""}` : "There is no OPD then any more") : undefined}
      back="/admin/opd"
      testID="page-seat"
      dock={
        all && s && fits.can.length && top.canWrite ? (
          <Button icon="check" needsNet off={!picked.length ? "Choose somebody" : bad ? (free ? `Only ${count(free, "seat")} free` : "The seat was just taken") : false} onPress={go} testID="seat-give">
            {picked.length ? `Give it to ${list(names)}` : "Give the seat"}
          </Button>
        ) : undefined
      }
    >
      <Load q={q} skeleton="rows" what="who can come" isEmpty={() => !fits.can.length} empty={<Empty title="Nobody is free that day" button="Back to the day" onPress={() => goBack("/admin/opd")}>Everybody is away, comes already, or has all cases.</Empty>}>
        {() => (
          <>
            {best && (!f || best.p.name.toLowerCase().includes(f)) ? (
              <Group title="Needs it most">
                <Card pad={false}>
                  <Ticks items={[tick(best)]} on={picked} onChange={() => toggle(best.p.id)} testID="seat-best" />
                </Card>
              </Group>
            ) : null}
            {picked.map((id) => {
              const p = name(id);
              if (!p?.movable.length) return null;
              const day = insteadOf(id);
              return (
                <Notice key={id} icon="calendar" word="Change" onPress={() => setFlip(flip.includes(id) ? flip.filter((x) => x !== id) : [...flip, id])}>
                  {day ? `For ${first(p.name)} this takes the place of ${short(day)}` : `For ${first(p.name)} this is an extra visit`}
                </Notice>
              );
            })}
            {free > picked.length ? mates.map((id) => <Tick key={id} on={false} onPress={() => setOn([...picked, id])} title={`Add ${first(name(id)?.name ?? "")} too`} sub="They travel together" />) : null}
            <Search value={find} onChange={setFind} side={<FilterButton on={filter.length} onPress={() => { setWish(filter); setPanel(true); }} />} />
            {filter.length ? <Showing onClear={() => setFilter([])}>{`Showing ${filter.join(", ").toLowerCase()}, ${rest.length}`}</Showing> : null}
            {shown.length ? (
              <Group title="They can come too">
                <Ticks items={shown.map(tick)} on={picked} onChange={(ids) => toggle(ids.find((x) => !picked.includes(x)) ?? picked.find((x) => !ids.includes(x) && shown.some((c) => c.p.id === x)) ?? "")} testID="seat-list" />
              </Group>
            ) : f ? <T tone="soft">{`Nobody called ${find} can come that day.`}</T> : null}
            {!f && !more && rest.length > 10 ? <Row icon="down" title={`Show ${rest.length - 10} more`} onPress={() => setMore(true)} /> : null}
            {(f ? fits.cannot.filter((c) => c.p.name.toLowerCase().includes(f)) : fits.cannot).length ? (
              <Group title="They can’t come">
                {(f ? fits.cannot.filter((c) => c.p.name.toLowerCase().includes(f)) : fits.cannot).slice(0, f || more ? 200 : 4).map((c) => (
                  <Tick key={c.p.id} on={false} off title={c.p.name} sub={c.why} lead={<Face name={c.p.name} photo={c.p.photo} size={36} />} />
                ))}
              </Group>
            ) : null}
          </>
        )}
      </Load>
      <Panel open={panel} onClose={() => setPanel(false)} title="Show only" foot={<Button onPress={() => { setFilter(wish); setPanel(false); }} testID="filter-apply">Show</Button>}>
        <Ticks items={WANT.map((w) => ({ id: w, title: w }))} on={wish} onChange={setWish} />
      </Panel>
    </Screen>
  );
}
