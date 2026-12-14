import { DateInputParts } from 'ngx-govuk-frontend/date-input';
import {
  AnswerOption,
  APIARY_REGIONS,
  APIARY_TYPES,
  BEE_SPECIES,
  BEEKEEPING_EXPERIENCE,
} from './answer-options';
import {
  APPLICATION_TASKS,
  ApplicationTask,
  TaskAnswers,
} from './application-tasks';

/** One answer as a summary list shows it. */
export interface AnswerRow {
  /** The question, as the row's key. */
  readonly key: string;
  /** The answer, one entry per line. */
  readonly lines: readonly string[];
}

/** A task's answers, in the order its question page asks them. */
export interface AnswerSection {
  readonly task: ApplicationTask;
  readonly rows: readonly AnswerRow[];
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

/**
 * Turns the answers of every task into the rows a summary list shows: a
 * choice by its label, a date in words, an address over several lines.
 * Sections follow the order of the task list.
 */
export function summariseAnswers(
  answers: TaskAnswers,
): readonly AnswerSection[] {
  const rowsByTask: { readonly [K in keyof TaskAnswers]: AnswerRow[] } = {
    'about-you': [
      row('Full name', answers['about-you'].fullName),
      row('Email address', answers['about-you'].email),
      row('Date of birth', dateInWords(answers['about-you'].dateOfBirth)),
    ],
    apiary: [
      {
        key: 'Address',
        lines: [
          answers.apiary.street,
          answers.apiary.town,
          answers.apiary.postcode,
        ],
      },
      row('Region', labelOf(APIARY_REGIONS, answers.apiary.region)),
      row('Type of apiary', labelOf(APIARY_TYPES, answers.apiary.apiaryType)),
      row('Number of hives', String(answers.apiary.hiveCount)),
    ],
    bees: [
      {
        key: 'Bees you keep',
        lines: answers.bees.species.map((species) =>
          labelOf(BEE_SPECIES, species),
        ),
      },
      row(
        'Time keeping bees',
        labelOf(BEEKEEPING_EXPERIENCE, answers.bees.experience),
      ),
      row(
        'Visited by a bee inspector',
        answers.bees.hasBeenInspected ? 'Yes' : 'No',
      ),
      ...(answers.bees.hasBeenInspected
        ? [row('What the inspector found', answers.bees.inspectionDetails)]
        : []),
    ],
    documents: [row('Site plan', answers.documents.sitePlanFileName)],
  };
  return APPLICATION_TASKS.map((task) => ({ task, rows: rowsByTask[task.id] }));
}

function row(key: string, line: string): AnswerRow {
  return { key, lines: [line] };
}

/** The label the user chose from, for a value the options include. */
function labelOf<TValue extends string>(
  options: readonly AnswerOption<TValue>[],
  value: TValue,
): string {
  return options.find((option) => option.value === value)?.label ?? value;
}

/** A complete date as GOV.UK writes it, such as "27 March 1985". */
function dateInWords({ day, month, year }: DateInputParts): string {
  const monthName = MONTH_NAMES[Number(month) - 1] ?? month;
  return `${Number(day)} ${monthName} ${year.trim()}`;
}
