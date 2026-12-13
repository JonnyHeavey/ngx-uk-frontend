/** The day an application was sent, as GOV.UK writes dates, such as "14 January 2026". */
export function submittedDate(isoTimestamp: string): string {
  return new Date(isoTimestamp).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
