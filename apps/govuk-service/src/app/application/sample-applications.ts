import { ApiaryRegion, ApiaryType } from './answer-options';
import { ApplicationStatus } from './application-statuses';
import { TaskAnswers } from './application-tasks';
import type { SubmittedApplication } from './application.store';

/** The parts of a sample application that differ from one sample to the next. */
interface SampleDetails {
  readonly reference: string;
  readonly submittedAt: string;
  readonly status: ApplicationStatus;
  readonly street: string;
  readonly town: string;
  readonly postcode: string;
  readonly region: ApiaryRegion;
  readonly apiaryType: ApiaryType;
  readonly hiveCount: number;
}

/** Every sample is sent by the same fictional applicant, as one account's applications are. */
function sampleApplication(details: SampleDetails): SubmittedApplication {
  const answers: TaskAnswers = {
    'about-you': {
      fullName: 'Sam Sample',
      email: 'sam.sample@example.com',
      dateOfBirth: { day: '1', month: '4', year: '1980' },
    },
    apiary: {
      street: details.street,
      town: details.town,
      postcode: details.postcode,
      region: details.region,
      apiaryType: details.apiaryType,
      hiveCount: details.hiveCount,
    },
    bees: {
      species: ['honey-bee'],
      experience: 'over-5-years',
      hasBeenInspected: false,
      inspectionDetails: '',
    },
    documents: { sitePlanFileName: 'sample-site-plan.pdf' },
  };
  return {
    reference: details.reference,
    submittedAt: details.submittedAt,
    status: details.status,
    answers,
  };
}

/**
 * Fictional applications every new session starts with, oldest first, so the
 * list of applications has more than one page and shows every status.
 */
export const SAMPLE_APPLICATIONS: readonly SubmittedApplication[] = (
  [
    {
      reference: 'BKL-DEMO-2345',
      submittedAt: '2026-01-14T12:00:00.000Z',
      status: 'approved',
      street: '1 Comb Lane',
      town: 'Hiveton',
      postcode: 'ZZ1 1AA',
      region: 'south-west',
      apiaryType: 'home',
      hiveCount: 4,
    },
    {
      reference: 'BKL-DEMO-3456',
      submittedAt: '2026-03-02T12:00:00.000Z',
      status: 'refused',
      street: '2 Pollen Road',
      town: 'Waxley',
      postcode: 'ZZ2 2BB',
      region: 'midlands',
      apiaryType: 'out',
      hiveCount: 30,
    },
    {
      reference: 'BKL-DEMO-4567',
      submittedAt: '2026-05-19T12:00:00.000Z',
      status: 'approved',
      street: '3 Nectar Way',
      town: 'Honeycombe',
      postcode: 'ZZ3 3CC',
      region: 'east',
      apiaryType: 'out',
      hiveCount: 8,
    },
    {
      reference: 'BKL-DEMO-5678',
      submittedAt: '2026-07-07T12:00:00.000Z',
      status: 'withdrawn',
      street: '4 Drone Hill',
      town: 'Swarmsby',
      postcode: 'ZZ4 4DD',
      region: 'yorkshire',
      apiaryType: 'migratory',
      hiveCount: 12,
    },
    {
      reference: 'BKL-DEMO-6789',
      submittedAt: '2026-09-23T12:00:00.000Z',
      status: 'in-review',
      street: '5 Queen Street',
      town: 'Pollenford',
      postcode: 'ZZ5 5EE',
      region: 'wales',
      apiaryType: 'out',
      hiveCount: 6,
    },
    {
      reference: 'BKL-DEMO-7892',
      submittedAt: '2026-10-30T12:00:00.000Z',
      status: 'in-review',
      street: '6 Brood Close',
      town: 'Waxley',
      postcode: 'ZZ2 6FF',
      region: 'midlands',
      apiaryType: 'home',
      hiveCount: 2,
    },
    {
      reference: 'BKL-DEMO-8923',
      submittedAt: '2026-11-25T12:00:00.000Z',
      status: 'submitted',
      street: '7 Swarm Row',
      town: 'Hiveton',
      postcode: 'ZZ1 7GG',
      region: 'south-west',
      apiaryType: 'out',
      hiveCount: 10,
    },
  ] satisfies SampleDetails[]
).map(sampleApplication);
