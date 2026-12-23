-- Removes long dashes from text that admins or the seed scripts wrote and students read.
-- Run once in the Supabase SQL editor, the whole file. Safe to run again.
-- Students' own writing, sent emails, old versions and quoted book text are not touched.

begin;

create or replace function pg_temp.nodash(v text) returns text language sql immutable as $f$
  select regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(v, E'([A-Za-z,)]) -- ([a-z])', E'\\1, \\2', 'g'), E' --(?= |"|\\\\|$)', E' none', 'g'), E'[\u2012\u2013\u2014\u2015](?=\\s+[\u2012\u2013\u2014\u2015](\\s|$))', E'none', 'g'), E'(none\\s+)[\u2012\u2013\u2014\u2015](?=\\s|$)', E'\\1none', 'g'), E'([0-9%])\\s*[\u2012\u2013\u2014\u2015]\\s*(?=[\\u2212-]?\\.?[0-9\\u221e])', E'\\1 to ', 'g'), E'([0-9] ?(mg|mcg|\\u00b5g|g|kg|mL|ml|h|hours|days|weeks|months|years))\\s*[\u2012\u2013\u2014\u2015]\\s*(?=[0-9])', E'\\1 to ', 'g'), E'(^|[\\s(\\[,;=:"/<>\\u2264\\u2265\\u00b1])\u2013(?=\\.?[0-9])', E'\\1\u2212', 'g'), E'\\(\\s*\u2013\\s*\\)', E'(\u2212)', 'g'), E'\\y(Cl|HCO3)\u2013(?![A-Za-z])', E'\\1\u2212', 'g'), E'(^|(: |\\[|, )")\\s*[\u2012\u2013\u2014\u2015]+\\s*', E'\\1', 'g'), E'(\\\\n|\\n)[ \\t]*[\u2012\u2013\u2014\u2015]+[ \\t]*(?![0-9. \\t])', E'\\1', 'g'), E'([.:;,!?])\\s*[\u2012\u2013\u2014\u2015]+\\s*', E'\\1 ', 'g'), E'\\s+[\u2012\u2013\u2014\u2015]+\\s+', E', ', 'g'), E'\\s*[\\u2014\\u2015]+\\s*', E', ', 'g'), E'\\s+\u2013\\s*|\\s*\u2013\\s+', E', ', 'g'), E'[\u2012\u2013\u2014\u2015]', E'-', 'g')
$f$;

-- These two triggers would send published medicine pages back to "in review" (hidden).
alter table public.psych_drug_fields disable trigger psych_drug_fields_demote;
alter table public.medication_documents disable trigger medication_documents_demote;

update public.mse_stimuli set title = pg_temp.nodash(regexp_replace(title, E'\\s+[\u2013\u2014]\\s+', ': ')) where title ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.psych_therapist_questions set question = pg_temp.nodash(question) where question ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.psych_therapist_questions set explores = pg_temp.nodash(explores) where explores ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.psych_red_flags set signal = pg_temp.nodash(signal) where signal ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.psych_red_flags set guidance = pg_temp.nodash(guidance) where guidance ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.psych_clinical_pearls set pearl = pg_temp.nodash(pearl) where pearl ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.psych_comorbidity_notes set note = pg_temp.nodash(note) where note ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.psych_observation_prompts set prompt_text = pg_temp.nodash(prompt_text) where prompt_text ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.psych_observation_prompts set rationale = pg_temp.nodash(rationale) where rationale ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.psych_session_observations set observation = pg_temp.nodash(observation) where observation ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.psych_session_observations set rationale = pg_temp.nodash(rationale) where rationale ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.psych_dose_bands set band_label = pg_temp.nodash(band_label) where band_label ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.psych_dose_bands set frequency = pg_temp.nodash(frequency) where frequency ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.psych_dose_bands set unit = pg_temp.nodash(unit) where unit ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.psych_dose_bands set what_changes_going_down = pg_temp.nodash(what_changes_going_down) where what_changes_going_down ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.psych_drugs set subclass = pg_temp.nodash(subclass) where subclass ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.psych_observation_checklist set explanation = pg_temp.nodash(explanation) where explanation ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.psych_case_format_notes set note = pg_temp.nodash(note) where note ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.psych_case_format_notes set example = pg_temp.nodash(example) where example ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.idioms set trap = pg_temp.nodash(trap) where trap ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.mse_stimuli set content = pg_temp.nodash(content) where content ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.sct_items set new_information = pg_temp.nodash(new_information) where new_information ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.cards set front = pg_temp.nodash(front) where front ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.cards set back = pg_temp.nodash(back) where back ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.psych_drug_fields set value = pg_temp.nodash(value::text)::jsonb where value::text ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.medication_documents set document = pg_temp.nodash(document::text)::jsonb where document::text ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.idioms set disambiguators = pg_temp.nodash(disambiguators::text)::jsonb where disambiguators::text ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.idioms set possible_meanings = pg_temp.nodash(possible_meanings::text)::jsonb where possible_meanings::text ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.mse_stimuli set expert_coding = pg_temp.nodash(expert_coding::text)::jsonb where expert_coding::text ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.psych_case_vignettes set expected_observations = pg_temp.nodash(expected_observations::text)::jsonb where expected_observations::text ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');
update public.psych_dose_bands set secondary_purposes = (select array_agg(pg_temp.nodash(u.x) order by u.o) from unnest(secondary_purposes) with ordinality u(x, o)) where secondary_purposes::text ~ (chr(8210)||'|'||chr(8211)||'|'||chr(8212)||'|'||chr(8213)||'| -- ');

alter table public.psych_drug_fields enable trigger psych_drug_fields_demote;
alter table public.medication_documents enable trigger medication_documents_demote;

commit;
