"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { chipClass, chipRow, fieldClass, Fold, labelClass, quietButton, textButton } from "@/components/ds/parts";
import { SaveButton, SaveError, useSaveState } from "@/components/ds/save";
import { DayPicker } from "@/app/(dashboard)/admin/website/day-picker";
import { formatDateIST } from "@/lib/format";
import { useDraft } from "@/lib/hooks/use-draft";
import { prepareParentFile, saveParentAge, saveParentYes, withdrawParentYes } from "@/lib/parent-yes/actions";
import { CAME_AS, checkYes, EMPTY_YES, FILE_MAX, FILE_TYPES, PARENT_BUCKET, PARENT_SQL, readMonth, RELATIONS, signedFrom, type YesForm } from "@/lib/parent-yes/rules";
import type { ParentCard, ParentYes } from "@/lib/parent-yes/store";
import { mobileDisplay } from "@/lib/crm/views";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

/** One choice out of a few, as chips. */
function Choice({ label, value, options, onChange, disabled }: { label: string; value: string; options: Record<string, string>; onChange: (v: string) => void; disabled?: boolean }) {
  const id = React.useId();
  return (
    <div role="group" aria-labelledby={id} className="flex min-w-0 flex-col gap-2">
      <span id={id} className={labelClass}>{label}</span>
      <span className={chipRow}>
        {Object.entries(options).map(([k, words]) => (
          <button key={k} type="button" aria-pressed={value === k} disabled={disabled} onClick={() => onChange(k)} className={chipClass(value === k)}>
            {words}
          </button>
        ))}
      </span>
    </div>
  );
}

/** On a student's page, for full admins: who was under 18 when joining, and the signed yes of a parent or guardian. Nothing here locks the student. */
export function ParentYesCard({ userId, card, today }: { userId: string; card: ParentCard; today: string }) {
  if (!card.ready) {
    return card.why === "step" ? (
      <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">
        The database step for this is missing. Paste {PARENT_SQL} (<Link href="/admin/infra" className={cn(textButton, "min-h-0")}>Database updates</Link>). Everything else works as before.
      </p>
    ) : (
      <p role="alert" className="type-small font-semibold">This could not be read just now. Refresh the page.</p>
    );
  }
  return <Ready key={card.age ? `${card.age.under18}${card.age.turns18}` : "none"} userId={userId} card={card} today={today} />;
}

function Ready({ userId, card, today }: { userId: string; card: Extract<ParentCard, { ready: true }>; today: string }) {
  const { age, state, list } = card;
  const now = list[0] && !list[0].withdrawn ? list[0] : null;
  // Without "under 18" the yes no longer counts above, so it moves to "Before": it is never out of sight.
  const before = now && age?.under18 ? list.slice(1) : list;
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <AgeQuestion userId={userId} age={age} today={today} hasYes={Boolean(now)} />
      {state === "turned_18" ? <p className="type-body font-semibold">They are 18 now. Nothing more is needed.</p> : null}
      {state === "missing" ? <p className="type-body font-semibold">No signed yes yet. The student sees this in Me, with a letter to print.</p> : null}
      {state === "withdrawn" ? <p className="type-body font-semibold">The yes was taken back. You decide what happens now. Nothing is locked.</p> : null}
      {now && age?.under18 ? <YesFacts userId={userId} yes={now} /> : null}
      {state === "missing" || state === "withdrawn" || state === "signed" ? (
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
          <RecordYes key={now?.id ?? `new-${list.length}`} userId={userId} now={now} today={today} />
          {now ? <TakeBack userId={userId} yes={now} /> : null}
          <Link href="/me/parents-yes" className={textButton}>Letter to print</Link>
        </div>
      ) : null}
      {before.length ? (
        <Fold title="Before">
          <ul className="flex min-w-0 flex-col gap-5">
            {before.map((y) => (
              <li key={y.id} className="min-w-0"><YesFacts userId={userId} yes={y} /></li>
            ))}
          </ul>
        </Fold>
      ) : null}
    </div>
  );
}

function AgeQuestion({ userId, age, today, hasYes }: { /** A signed yes counts now: another answer is asked about once. */ hasYes: boolean; userId: string; age: Extract<ParentCard, { ready: true }>["age"]; today: string }) {
  const router = useRouter();
  const save = useSaveState();
  const saved = !age ? "not_asked" : age.under18 ? "yes" : "no";
  const [answer, setAnswer] = React.useState(saved);
  const [month, setMonth] = React.useState(age?.turns18 ? String(Number(age.turns18.slice(5, 7))) : "");
  const [year, setYear] = React.useState(age?.turns18?.slice(0, 4) ?? "");
  const [ask, setAsk] = React.useState<string | null>(null);
  const id = React.useId();
  const send = (next: string) =>
    void save
      .run(() => {
        const checked = next === "yes" ? readMonth(month, year, today) : null;
        return checked && !checked.ok ? checked : saveParentAge(userId, { answer: next, month, year });
      })
      .then((ok) => (ok ? router.refresh() : next === "yes" ? undefined : setAnswer(saved)));
  const read = readMonth(month, year, today);
  const same = saved === "yes" && read.ok && read.turns18 === age?.turns18;
  return (
    <form
      noValidate
      className="flex min-w-0 flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        send("yes");
      }}
    >
      <Choice
        label="Under 18 when joining"
        value={answer}
        options={{ yes: "Yes", no: "No", not_asked: "Not asked yet" }}
        disabled={save.pending}
        onChange={(v) => {
          setAnswer(v);
          save.reset();
          if (v === "yes" || v === saved) return;
          if (hasYes && saved === "yes") setAsk(v);
          else send(v);
        }}
      />
      {answer === "yes" ? (
        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className={cn(labelClass, "mb-2")}>They turn 18 in</legend>
          <div className="flex min-w-0 flex-wrap items-end gap-2">
            <label htmlFor={`${id}m`} className="flex w-20 flex-col gap-1 type-caption text-muted-foreground">
              Month
              <input id={`${id}m`} inputMode="numeric" maxLength={2} placeholder="3" autoComplete="off" value={month} onChange={(e) => setMonth(e.target.value)} className={fieldClass} />
            </label>
            <label htmlFor={`${id}y`} className="flex w-28 flex-col gap-1 type-caption text-muted-foreground">
              Year
              <input id={`${id}y`} inputMode="numeric" maxLength={4} placeholder={String(Number(today.slice(0, 4)) + 1)} autoComplete="off" value={year} onChange={(e) => setYear(e.target.value)} className={fieldClass} />
            </label>
            {same ? null : <button type="submit" disabled={save.pending} className={cn(quietButton, "min-h-12")}>Save</button>}
          </div>
        </fieldset>
      ) : null}
      <SaveError message={save.status === "error" ? save.error : null} />
      <MobileBottomSheet
        open={ask !== null}
        onOpenChange={(o) => {
          if (o) return;
          setAsk(null);
          setAnswer(saved);
        }}
        title={ask === "no" ? "Change this to No?" : "Change this to Not asked yet?"}
        description="There is a signed yes. It stays, with its scan, under Before."
      >
        <button
          type="button"
          className={cn(quietButton, "w-full")}
          onClick={() => {
            const next = ask!;
            setAsk(null);
            send(next);
          }}
        >
          Yes, change it
        </button>
      </MobileBottomSheet>
    </form>
  );
}

function YesFacts({ userId, yes }: { userId: string; yes: ParentYes }) {
  const rows: [string, React.ReactNode][] = [
    [RELATIONS[yes.relation], yes.name],
    ["Phone", mobileDisplay(yes.phone)],
    ["Signed", formatDateIST(yes.signedOn)],
    ["Came as", CAME_AS[yes.cameAs]],
    ["Photos and videos", yes.photosOk ? "Yes" : "No"],
    ["Recorded", `${formatDateIST(yes.recordedAt)}, ${yes.recordedBy}`],
    ...(yes.withdrawn ? ([["Taken back", `${formatDateIST(yes.withdrawn.at)}, ${yes.withdrawn.by}`], ["Why", yes.withdrawn.reason]] as [string, string][]) : []),
  ];
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dl className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex min-w-0 justify-between gap-4 py-2 type-small">
            <dt className="shrink-0 text-muted-foreground">{k}</dt>
            <dd className="min-w-0 text-right font-semibold [overflow-wrap:anywhere]">{v}</dd>
          </div>
        ))}
      </dl>
      {yes.hasFile ? (
        <a href={`/api/admin/students/${userId}/parent-yes/${yes.id}`} target="_blank" rel="noopener noreferrer" className={textButton}>
          Open the signed page
        </a>
      ) : null}
    </div>
  );
}

const readDraft = (text: string, start: YesForm): YesForm => {
  if (!text) return start;
  try {
    return { ...start, ...(JSON.parse(text) as Partial<YesForm>) };
  } catch {
    return start;
  }
};

function RecordYes({ userId, now, today }: { userId: string; now: ParentYes | null; today: string }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const start: YesForm = now ? { name: now.name, relation: now.relation, phone: now.phone, signedOn: now.signedOn, cameAs: now.cameAs, photos: now.photosOk ? "yes" : "no" } : EMPTY_YES;
  // The parent's name, phone number and scan are never kept on this device. The other answers are.
  const [person, setPerson] = React.useState({ name: start.name, phone: start.phone });
  const draft = useDraft(`parent-yes:${userId}:${now?.id ?? "new"}`);
  const form = { ...readDraft(draft.value, start), ...person };
  const [file, setFile] = React.useState<File | null>(null);
  const [days, setDays] = React.useState(false);
  const save = useSaveState();
  // One press, one key: the same form sent again is the same yes. Any change makes a new one.
  const sending = React.useRef<{ key: string; path: string | null } | null>(null);
  const set = (k: keyof YesForm) => (v: string) => {
    sending.current = null;
    if (k === "name" || k === "phone") return setPerson({ ...person, [k]: v });
    const next: YesForm = { ...form, [k]: v };
    const { relation, signedOn, cameAs, photos } = next;
    draft.setValue(JSON.stringify({ relation, signedOn, cameAs, photos }));
  };
  const id = React.useId();
  const keepFile = Boolean(now?.hasFile) && !file;

  async function send() {
    const checked = checkYes(form, today, Boolean(file) || keepFile);
    if (!checked.ok) return checked;
    sending.current ??= { key: crypto.randomUUID(), path: null };
    const s = sending.current;
    if (file && !s.path) {
      const place = await prepareParentFile(userId, { type: file.type, size: file.size });
      if (!place.ok) return place;
      const up = await createClient().storage.from(PARENT_BUCKET).uploadToSignedUrl(place.path, place.token, file, { contentType: file.type });
      if (up.error) return { ok: false, error: "The file could not be sent. Check your connection and try again." };
      s.path = place.path;
    }
    return saveParentYes(userId, { form, file: s.path, keepFile, key: s.key });
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={quietButton}>
        {now ? "Change" : "Record the signed yes"}
      </button>
      <MobileBottomSheet open={open} onOpenChange={setOpen} title={now ? "Change the signed yes" : "Record the signed yes"} description={now ? "What was there before stays below the card." : undefined}>
        <form
          noValidate
          className="flex min-w-0 flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            void save.run(send).then((ok) => {
              if (!ok) return;
              draft.clear();
              sending.current = null;
              setFile(null);
              setOpen(false);
              router.refresh();
            });
          }}
        >
          <Choice label="Who signed" value={form.relation} options={RELATIONS} onChange={set("relation")} />
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor={`${id}n`} className={labelClass}>Their name</label>
            <input id={`${id}n`} value={form.name} onChange={(e) => set("name")(e.target.value)} maxLength={120} autoComplete="off" className={fieldClass} />
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor={`${id}p`} className={labelClass}>Their phone number</label>
            <input id={`${id}p`} type="tel" inputMode="tel" value={form.phone} onChange={(e) => set("phone")(e.target.value)} autoComplete="off" className={fieldClass} />
          </div>
          <div className="flex min-w-0 flex-col items-start gap-2">
            <span className={labelClass}>Day it was signed</span>
            <button type="button" aria-expanded={days} onClick={() => setDays(!days)} className={quietButton}>
              {form.signedOn ? formatDateIST(form.signedOn) : "Choose the day"}
            </button>
            {days ? (
              <DayPicker
                label="Day it was signed"
                value={form.signedOn || null}
                from={signedFrom(today)}
                to={today}
                onChange={(d) => {
                  set("signedOn")(d);
                  setDays(false);
                }}
              />
            ) : null}
          </div>
          <Choice label="How it came" value={form.cameAs} options={CAME_AS} onChange={set("cameAs")} />
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor={`${id}f`} className={labelClass}>Scan or photo of the signed page</label>
            <input
              id={`${id}f`}
              type="file"
              accept={Object.values(FILE_TYPES).join(",")}
              aria-describedby={`${id}h`}
              onClick={(e) => (e.currentTarget.value = "")}
              onChange={(e) => {
                sending.current = null;
                save.reset();
                setFile(e.target.files?.[0] ?? null);
              }}
              className="min-h-11 w-full min-w-0 type-small file:mr-3 file:min-h-11 file:rounded-[var(--ds-radius)] file:border-[1.5px] file:border-solid file:border-[var(--ds-card-line)] file:bg-transparent file:px-4 file:font-semibold file:text-foreground"
            />
            <p id={`${id}h`} className={cn("type-small", file && file.size > FILE_MAX ? "font-semibold text-destructive" : "text-muted-foreground")}>
              {keepFile ? "The page you have stays unless you choose a new one." : "A photo or a PDF, up to 10 MB. Only full admins can open it."}
            </p>
          </div>
          <Choice label="Photos and videos on the website and social media" value={form.photos} options={{ yes: "Yes", no: "No" }} onChange={set("photos")} />
          <SaveError message={save.status === "error" ? save.error : null} />
          <SaveButton type="submit" status={save.status} className="w-full">Save</SaveButton>
        </form>
      </MobileBottomSheet>
    </>
  );
}

function TakeBack({ userId, yes }: { userId: string; yes: ParentYes }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [reason, setReason] = React.useState("");
  const save = useSaveState();
  const id = React.useId();
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={textButton}>The parent took it back</button>
      <MobileBottomSheet open={open} onOpenChange={setOpen} title="Did the parent take the yes back?" description="It stays in the history. The student is not locked out: you decide.">
        <form
          noValidate
          className="flex min-w-0 flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            void save.run(() => withdrawParentYes(userId, yes.id, reason)).then((ok) => {
              if (!ok) return;
              setOpen(false);
              router.refresh();
            });
          }}
        >
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor={id} className={labelClass}>Why, in a few words</label>
            <input id={id} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} autoComplete="off" className={fieldClass} />
          </div>
          <SaveError message={save.status === "error" ? save.error : null} />
          <SaveButton type="submit" status={save.status} className="w-full">Yes, taken back</SaveButton>
        </form>
      </MobileBottomSheet>
    </>
  );
}
