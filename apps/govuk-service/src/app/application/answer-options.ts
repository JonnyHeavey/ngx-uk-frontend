/** One choice a question offers: the value saved and the text the user sees. */
export interface AnswerOption<TValue extends string> {
  readonly value: TValue;
  readonly label: string;
  readonly hint?: string;
}

/** The bee inspection regions an apiary can be in. */
export const APIARY_REGIONS = [
  { value: 'north-east', label: 'North East England' },
  { value: 'north-west', label: 'North West England' },
  { value: 'yorkshire', label: 'Yorkshire and the Humber' },
  { value: 'midlands', label: 'Midlands' },
  { value: 'east', label: 'East of England' },
  { value: 'south-east', label: 'South East England' },
  { value: 'south-west', label: 'South West England' },
  { value: 'wales', label: 'Wales' },
] as const satisfies readonly AnswerOption<string>[];

export type ApiaryRegion = (typeof APIARY_REGIONS)[number]['value'];

/** Where an apiary sits in relation to the beekeeper. */
export const APIARY_TYPES = [
  {
    value: 'home',
    label: 'Home apiary',
    hint: 'At the address where you live',
  },
  {
    value: 'out',
    label: 'Out apiary',
    hint: 'On land away from where you live',
  },
  {
    value: 'migratory',
    label: 'Migratory apiary',
    hint: 'Hives that move between sites during the year',
  },
] as const satisfies readonly AnswerOption<string>[];

export type ApiaryType = (typeof APIARY_TYPES)[number]['value'];

/** The bees a beekeeper can keep under the licence. */
export const BEE_SPECIES = [
  { value: 'honey-bee', label: 'Honey bees' },
  { value: 'bumblebee', label: 'Bumblebees' },
  { value: 'mason-bee', label: 'Mason bees' },
] as const satisfies readonly AnswerOption<string>[];

export type BeeSpecies = (typeof BEE_SPECIES)[number]['value'];

/** How long the applicant has kept bees. */
export const BEEKEEPING_EXPERIENCE = [
  { value: 'under-1-year', label: 'Less than 1 year' },
  { value: '1-to-5-years', label: '1 to 5 years' },
  { value: 'over-5-years', label: 'More than 5 years' },
] as const satisfies readonly AnswerOption<string>[];

export type BeekeepingExperience =
  (typeof BEEKEEPING_EXPERIENCE)[number]['value'];
