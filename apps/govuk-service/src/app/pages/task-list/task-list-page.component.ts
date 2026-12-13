import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { GovUKBackLinkComponent } from 'ngx-govuk-frontend/back-link';
import {
  GovUKTaskListComponent,
  GovUKTaskListItemDirective,
} from 'ngx-govuk-frontend/task-list';
import {
  APPLICATION_TASKS,
  CHECK_ANSWERS_PATH,
} from '../../application/application-tasks';
import { ApplicationStore } from '../../application/application.store';

/** The task list: each task of the application and whether it is completed. */
@Component({
  imports: [
    GovUKBackLinkComponent,
    GovUKTaskListComponent,
    GovUKTaskListItemDirective,
  ],
  templateUrl: './task-list-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskListPageComponent {
  private readonly store = inject(ApplicationStore);

  protected readonly tasks = computed(() =>
    APPLICATION_TASKS.map((task) => ({
      ...task,
      isCompleted: this.store.taskStatus(task.id) === 'completed',
    })),
  );

  protected readonly completedCount = computed(
    () => this.tasks().filter((task) => task.isCompleted).length,
  );

  /** The answers can be checked once every task is completed. */
  protected readonly canCheckAnswers = computed(
    () => this.completedCount() === this.tasks().length,
  );

  protected readonly checkAnswersPath = CHECK_ANSWERS_PATH;

  constructor() {
    // The task list is where an application begins, so a question page
    // opened from here finds one in progress.
    this.store.startApplication();
  }
}
