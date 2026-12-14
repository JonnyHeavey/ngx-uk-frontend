import { TaskAnswers } from '../application/application-tasks';

/** Valid answers to every task, for specs that need tasks completed. */
export const SAMPLE_ANSWERS: TaskAnswers = {
  'about-you': {
    fullName: 'Ada Lovelace',
    email: 'ada@example.com',
    dateOfBirth: { day: '10', month: '12', year: '1985' },
  },
  apiary: {
    street: '1 Orchard Lane',
    town: 'Hiveton',
    postcode: 'AB1 2CD',
    region: 'south-west',
    apiaryType: 'out',
    hiveCount: 12,
  },
  bees: {
    species: ['honey-bee', 'mason-bee'],
    experience: '1-to-5-years',
    hasBeenInspected: true,
    inspectionDetails: 'Visited in May 2025. No disease found.',
  },
  documents: { sitePlanFileName: 'site-plan.pdf' },
};
