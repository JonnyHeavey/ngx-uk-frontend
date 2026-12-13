import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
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
  private readonly router = inject(Router);

  protected readonly startPath = START_PATH;

  /** The application sent last; the page's guard opens it only once there is one. */
  protected readonly application = computed(() =>
    this.store.lastSubmittedApplication(),
  );

  /**
   * `ngx-govuk-button` renders only a `<button>`, so it opens the task list,
   * which starts a new application, from its click handler.
   */
  protected applyAgain(): void {
    void this.router.navigateByUrl(TASK_LIST_PATH);
  }
}
