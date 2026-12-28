import { useQuery } from "@tanstack/react-query";
import * as React from "react";

import type { Me, MyDetails } from "@/api/contract";
import { ApiFailure, messageOf } from "@/api/errors";
import { queryClient } from "@/api/queries";
import { api, session } from "@/auth";
import { checkDetails, EMPTY_DETAILS, OCCUPATIONS, QUALIFICATIONS, STATES, type Details } from "@/details/fields";
import { useDraft } from "@/lib/drafts";
import { haptic } from "@/lib/haptics";
import { Button, Card, ErrorBox, Field, KeyValue, Notice, Picker, Quiet, Skeleton, T } from "@/next/kit";
import { Aside } from "./aside";
import { FormPage } from "./moment";

type K = keyof Details;
const OUTSIDE = "Outside India";
/** One small group on a page: who you are, where you live, what you do, and one look over all. */
const PAGES: { title: string; lead?: string; keys: K[] }[] = [
  { title: "First, your name", lead: "It stands on your certificate, so write it in full.", keys: ["full_name", "phone"] },
  { title: "Where do you live?", keys: ["state", "country", "city"] },
  { title: "What do you do?", keys: ["qualification", "institution", "occupation"] },
];
const opts = (list: readonly string[]) => list.map((x) => ({ id: x, title: x }));

/** The missing details after joining. Typed words are kept, also when the app is closed. */
export function DetailsStep({ me }: { me: Me }) {
  const q = useQuery({ queryKey: ["setup", "details"], queryFn: () => api.get<MyDetails>("/me/details"), gcTime: 0 });
  // Given already (on the website, or a moment ago): the server says so, and this page goes.
  const given = q.data?.needed === false;
  React.useEffect(() => {
    if (given) void session.refreshMe();
  }, [given]);
  if (q.data && !given) return <Form me={me} start={{ ...EMPTY_DETAILS, ...q.data.values }} />;
  return (
    <FormPage testID="details-step" title="Tell us about you" foot={<Aside />}>
      {q.isError ? <ErrorBox what="your details" error={q.error} onRetry={q.refetch} /> : <Skeleton n={3} />}
    </FormPage>
  );
}

export function Form({ me, start, at = 0 }: { me: Me; start: Details; at?: number }) {
  const [v, setV] = React.useState<Details>(start);
  const [page, setPage] = React.useState(at);
  const [errors, setErrors] = React.useState<Partial<Record<K, string>>>({});
  const [fault, setFault] = React.useState<string | null>(null);
  const draft = useDraft<Details>("details", v, (d) => setV((now) => ({ ...now, ...Object.fromEntries(Object.entries(d).filter(([, x]) => x)) })));
  const set = (k: K) => (t: string) => {
    setV((x) => ({ ...x, [k]: t, ...(k === "state" ? { country: t === OUTSIDE ? "" : "India" } : {}) }));
    setErrors((x) => ({ ...x, [k]: undefined }));
  };
  const outside = v.state === OUTSIDE;
  const last = page === PAGES.length;
  const next = () => {
    const r = checkDetails(v);
    const mine = PAGES[page]!.keys.filter((k) => !r.ok && r.errors[k]);
    // The number is checked against the country only once that is known.
    const wrong = mine.filter((k) => !(k === "phone" && !v.state && v.phone.replace(/\D/g, "").length >= 8));
    if (wrong.length && !r.ok) {
      haptic.warn();
      setErrors(Object.fromEntries(wrong.map((k) => [k, r.errors[k]])));
      return;
    }
    setErrors({});
    haptic.select();
    setPage(page + 1);
  };
  const send = async () => {
    const r = checkDetails(v);
    if (!r.ok) {
      setErrors(r.errors);
      setPage(Math.max(0, PAGES.findIndex((p) => p.keys.some((k) => r.errors[k]))));
      return false;
    }
    try {
      await api.post("/me/details", { ...r.value, confirmed: true });
    } catch (e) {
      const errs = e instanceof ApiFailure && e.details.errors && typeof e.details.errors === "object" ? (e.details.errors as Partial<Record<K, string>>) : null;
      if (errs) {
        setErrors(errs);
        setPage(Math.max(0, PAGES.findIndex((p) => p.keys.some((k) => errs[k]))));
      }
      setFault(messageOf(e));
      return false;
    }
    draft.clear();
    // Off at once; the server's own answer follows.
    session.store.set({ me: { ...me, detailsAsk: false } });
    void session.refreshMe().then(() => queryClient.invalidateQueries());
    return true;
  };
  const p = PAGES[page];
  const field: Record<K, React.ReactNode> = {
    full_name: <Field key="full_name" label="Full name" value={v.full_name} onChange={set("full_name")} error={errors.full_name} max={80} testID="d-name" />,
    phone: <Field key="phone" label="Mobile number with WhatsApp" type="phone" value={v.phone} onChange={set("phone")} error={errors.phone} help="Outside India? Begin with + and the country code." testID="d-phone" />,
    state: <Picker key="state" label="State" value={v.state || null} options={opts(STATES)} onChange={set("state")} error={errors.state} testID="d-state" />,
    country: outside ? <Field key="country" label="Country" value={v.country} onChange={set("country")} error={errors.country} max={60} /> : null,
    city: <Field key="city" label="City or town" value={v.city} onChange={set("city")} error={errors.city} max={120} testID="d-city" />,
    qualification: <Picker key="qualification" label="Highest qualification" value={v.qualification || null} options={opts(QUALIFICATIONS)} onChange={set("qualification")} error={errors.qualification} testID="d-qualification" />,
    institution: <Field key="institution" label="College or workplace" value={v.institution} onChange={set("institution")} error={errors.institution} max={120} testID="d-institution" />,
    occupation: <Picker key="occupation" label="Right now you are" value={v.occupation || null} options={opts(OCCUPATIONS)} onChange={set("occupation")} error={errors.occupation} testID="d-occupation" />,
  };
  return (
    <FormPage testID="details-step" title={last ? "Is this right?" : p!.title} lead={last ? "Only the VIBHA team sees it. Your OPD team can see your number." : p!.lead} step={{ on: page + 1, of: PAGES.length + 1, word: last ? "Check" : p!.title }} onBack={page ? () => setPage(page - 1) : undefined} foot={<Aside />}>
      {fault ? <Notice tone="problem">{fault}</Notice> : null}
      {last ? (
        <>
          <Card>
            <KeyValue items={[["Name", v.full_name], ["Mobile", v.phone], ["Home", [v.city, outside ? v.country : v.state].filter(Boolean).join(", ")], ["Studied", v.qualification], ["At", v.institution], ["Now", v.occupation]]} />
          </Card>
          <Button onPress={send} needsNet done="Saved" testID="d-send">
            Yes, save it
          </Button>
          <Quiet icon="pen" onPress={() => setPage(0)}>
            Change something
          </Quiet>
        </>
      ) : (
        <>
          {p!.keys.map((k) => field[k])}
          <Button onPress={next} testID="d-next">
            Next
          </Button>
        </>
      )}
      {page === 0 ? <T tone="soft">Once, in about a minute.</T> : null}
    </FormPage>
  );
}
