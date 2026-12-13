import { SAMPLE_ANSWERS } from '../testing/sample-answers';
import { AnswerSection, summariseAnswers } from './answer-summary';
import { TaskAnswers, TaskId } from './application-tasks';

function section(
  sections: readonly AnswerSection[],
  task: TaskId,
): AnswerSection {
  const found = sections.find((candidate) => candidate.task.id === task);
  if (!found) {
    throw new Error(`No section for ${task}`);
  }
  return found;
}

function rowsOf(answers: TaskAnswers, task: TaskId) {
  return section(summariseAnswers(answers), task).rows;
}

describe('summariseAnswers', () => {
  it('gives one section per task, in task list order', () => {
    expect(
      summariseAnswers(SAMPLE_ANSWERS).map(({ task }) => task.title),
    ).toEqual(['About you', 'Your apiary', 'Your bees', 'Site plan']);
  });

  it('writes the date of birth in words', () => {
    expect(rowsOf(SAMPLE_ANSWERS, 'about-you')).toEqual([
      { key: 'Full name', lines: ['Ada Lovelace'] },
      { key: 'Email address', lines: ['ada@example.com'] },
      { key: 'Date of birth', lines: ['10 December 1985'] },
    ]);
  });

  it.each([
    [{ day: '1', month: '1', year: '1900' }, '1 January 1900'],
    [{ day: '07', month: '03', year: '1985' }, '7 March 1985'],
  ])('writes the date of birth %j as "%s"', (dateOfBirth, words) => {
    const answers: TaskAnswers = {
      ...SAMPLE_ANSWERS,
      'about-you': { ...SAMPLE_ANSWERS['about-you'], dateOfBirth },
    };

    expect(rowsOf(answers, 'about-you')[2].lines).toEqual([words]);
  });

  it('puts the address on three lines and shows choices by their labels', () => {
    expect(rowsOf(SAMPLE_ANSWERS, 'apiary')).toEqual([
      { key: 'Address', lines: ['1 Orchard Lane', 'Hiveton', 'AB1 2CD'] },
      { key: 'Region', lines: ['South West England'] },
      { key: 'Type of apiary', lines: ['Out apiary'] },
      { key: 'Number of hives', lines: ['12'] },
    ]);
  });

  it('lists each kind of bee on its own line and shows what the inspector found', () => {
    expect(rowsOf(SAMPLE_ANSWERS, 'bees')).toEqual([
      { key: 'Bees you keep', lines: ['Honey bees', 'Mason bees'] },
      { key: 'Time keeping bees', lines: ['1 to 5 years'] },
      { key: 'Visited by a bee inspector', lines: ['Yes'] },
      {
        key: 'What the inspector found',
        lines: ['Visited in May 2025. No disease found.'],
      },
    ]);
  });

  it('leaves out what the inspector found when no inspector has visited', () => {
    const answers: TaskAnswers = {
      ...SAMPLE_ANSWERS,
      bees: {
        ...SAMPLE_ANSWERS.bees,
        hasBeenInspected: false,
        inspectionDetails: '',
      },
    };

    expect(rowsOf(answers, 'bees').map(({ key }) => key)).toEqual([
      'Bees you keep',
      'Time keeping bees',
      'Visited by a bee inspector',
    ]);
    expect(rowsOf(answers, 'bees')[2].lines).toEqual(['No']);
  });

  it('names the uploaded site plan', () => {
    expect(rowsOf(SAMPLE_ANSWERS, 'documents')).toEqual([
      { key: 'Site plan', lines: ['site-plan.pdf'] },
    ]);
  });
});
