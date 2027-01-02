/** The name of the fake service, shown in the header, the cookie banner and every page title. */
export const SERVICE_NAME = 'Apply for a beekeeping licence';

/** Builds a page title in the GOV.UK pattern "Page – Service name". */
export function pageTitle(page: string): string {
  return `${page} – ${SERVICE_NAME}`;
}
