import { APPLICATIONS_PER_PAGE } from '../pages/applications/applications-page.component';
import { APPLICATION_STATUSES } from './application-statuses';
import { SAMPLE_APPLICATIONS } from './sample-applications';

describe('SAMPLE_APPLICATIONS', () => {
  it('fills more than one page of the list of applications', () => {
    expect(SAMPLE_APPLICATIONS.length).toBeGreaterThan(APPLICATIONS_PER_PAGE);
  });

  it('shows every status', () => {
    expect(new Set(SAMPLE_APPLICATIONS.map(({ status }) => status))).toEqual(
      new Set(Object.keys(APPLICATION_STATUSES)),
    );
  });

  it('gives each application its own reference', () => {
    const references = SAMPLE_APPLICATIONS.map(({ reference }) => reference);

    expect(new Set(references).size).toBe(references.length);
  });

  it('lists the applications oldest first, as the store keeps them', () => {
    const times = SAMPLE_APPLICATIONS.map(({ submittedAt }) =>
      Date.parse(submittedAt),
    );

    expect(times).toEqual([...times].sort((a, b) => a - b));
  });
});
