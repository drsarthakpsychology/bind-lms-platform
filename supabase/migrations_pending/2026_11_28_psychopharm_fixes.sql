-- Medicine library corrections (dose bands). Safe to run more than once.
-- Pages show a published document if one exists, so after running this
-- the text blocks (plain-language lines, clozapine and lithium wording, drug
-- notes) still need to be reloaded: run `npm run psych:seed-docs` (and the
-- other psych seed commands), or edit and republish them in the editor.

update psych_dose_bands b set range_low = 0.8, range_high = 1.2,
  why_this_dose = 'For an acute high the usual target is 0.8 to 1.2. Levels above this raise the risk of toxicity, so higher targets are no longer used.'
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'lithium%' and b.band_order = 1 and b.range_high = 1.5;

update psych_dose_bands b set range_low = 5, range_high = 10, band_label = 'Adult dose (women start at 5 mg)'
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'zolpidem%' and b.band_order = 1 and b.range_low = 10;

update psych_dose_bands b set range_low = 50, range_high = 50, band_label = 'Starting dose (slow-release form starts at 100 mg)'
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'fluvoxamine%' and b.band_order = 1 and b.range_low = 100;

update psych_dose_bands b set range_low = 300, range_high = 450,
  why_this_dose = 'Raised by 25 to 50 mg a day toward 300 to 450 mg a day by the end of 2 weeks; the dose is guided by blood levels.'
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'clozapine%' and b.band_order = 2 and b.range_low = 150;

update psych_dose_bands b set why_this_dose = 'Up to 900 mg a day in divided doses.'
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'clozapine%' and b.band_order = 3;

update psych_dose_bands b set range_low = 150, range_high = 400
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'bupropion%' and b.band_order = 2 and b.range_high = 450;

update psych_dose_bands b set range_low = 1, range_high = 6
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'benztropine%' and b.band_order = 2 and b.range_high = 8;

update psych_dose_bands b set why_this_dose = 'Older US dosing. Because of heart-rhythm (QT) risk, many countries now cap adults at 100 mg a day and older adults at 50 mg a day.'
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'hydroxyzine%' and b.band_order = 1;

update psych_dose_bands b set why_this_dose = 'Above the licensed maximum of 20 mg. Specialist use only, with ECG monitoring because escitalopram can prolong the QT interval.'
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'escitalopram%' and b.band_order = 3;

update psych_dose_bands b set primary_purpose = 'Moderate kidney impairment (not used if kidney function is severely reduced)'
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'acamprosate%' and b.band_order = 2;

-- Diazepam: remove the duplicate "up to 15 mg" band (band 2), then close the gap.
delete from psych_dose_bands b using psych_drugs d
where d.id = b.drug_id and d.generic_name ilike 'diazepam%' and b.band_order = 2 and b.range_low = 15 and b.range_high = 15;
update psych_dose_bands b set band_order = 2
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'diazepam%' and b.band_order = 3
  and not exists (select 1 from psych_dose_bands x where x.drug_id = b.drug_id and x.band_order = 2);
