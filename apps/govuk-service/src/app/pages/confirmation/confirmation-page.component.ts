import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  GovUKButtonComponent,
  GovUKButtonGroupComponent,
} from 'ngx-govuk-frontend/button';
import { GovUKPanelComponent } from 'ngx-govuk-frontend/panel';
import {
  START_PATH,
  TASK_LIST_PATH,
} from '../../application/application-tasks';
import { ApplicationStore } from '../../application/application.store';

/** Application submitted: the reference number of the application the user sent last. */
@Component({
  imports: [
    RouterLink,
    GovUKButtonComponent,
    GovUKButtonGroupComponent,
    GovUKPanelComponent,
  ],
  templateUrl: './confirmation-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmationPageComponent {
  private readonly store = inject(ApplicationStore);

  protected readonly startPath = START_PATH;
  protected readonly taskListPath = TASK_LIST_PATH;

  /** The application sent last; the page's guard opens it only once there is one. */
  protected readonly application = computed(() =>
    this.store.lastSubmittedApplication(),
  );
}
