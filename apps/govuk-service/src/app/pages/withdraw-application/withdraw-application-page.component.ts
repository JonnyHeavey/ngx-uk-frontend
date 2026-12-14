import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  GovUKButtonComponent,
  GovUKButtonGroupComponent,
} from 'ngx-govuk-frontend/button';
import { map } from 'rxjs';
import { applicationPath } from '../../application/application-tasks';
import { ApplicationStore } from '../../application/application.store';

/**
 * Withdraw an application: the user confirms they want to withdraw an
 * application that is not decided yet. The page's guard opens it only for
 * such an application.
 */
@Component({
  imports: [RouterLink, GovUKButtonComponent, GovUKButtonGroupComponent],
  templateUrl: './withdraw-application-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WithdrawApplicationPageComponent {
  private readonly store = inject(ApplicationStore);
  private readonly router = inject(Router);

  protected readonly reference = toSignal(
    inject(ActivatedRoute).paramMap.pipe(
      map((params) => params.get('reference') ?? ''),
    ),
    { initialValue: '' },
  );

  protected readonly detailPath = computed(() =>
    applicationPath(this.reference()),
  );

  /** Withdraws the application, then opens its page, which shows it as withdrawn. */
  protected withdraw(): void {
    this.store.withdrawApplication(this.reference());
    void this.router.navigateByUrl(this.detailPath());
  }
}
