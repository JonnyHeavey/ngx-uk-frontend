import { GovUKTagColor } from 'ngx-govuk-frontend/tag';

/** How the service shows a status: a tag, and what the status means for the user. */
export interface StatusDisplay {
  readonly label: string;
  readonly tagColor: GovUKTagColor;
  readonly description: string;
}

/** Where a sent application has reached, and how each status is shown. */
export const APPLICATION_STATUSES = {
  submitted: {
    label: 'Submitted',
    tagColor: 'blue',
    description:
      'We have received your application. A bee inspector will review it within 4 weeks.',
  },
  'in-review': {
    label: 'In review',
    tagColor: 'yellow',
    description:
      'A bee inspector is reviewing your application. We will email you if we need more information.',
  },
  approved: {
    label: 'Approved',
    tagColor: 'green',
    description:
      'Your licence has been approved. You can keep bees at this apiary for 3 years.',
  },
  refused: {
    label: 'Refused',
    tagColor: 'red',
    description:
      'Your application was refused. We have emailed you the reasons and how to appeal.',
  },
  withdrawn: {
    label: 'Withdrawn',
    tagColor: 'grey',
    description:
      'You withdrew this application. To keep bees at this apiary, send a new application.',
  },
} as const satisfies Record<string, StatusDisplay>;

export type ApplicationStatus = keyof typeof APPLICATION_STATUSES;

/** Whether the user can still withdraw an application: only while it is not decided. */
export function canWithdraw(status: ApplicationStatus): boolean {
  return status === 'submitted' || status === 'in-review';
}
