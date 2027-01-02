import type { Locator, Page } from '@playwright/test';
import { expect } from './test';

/** Opens the task list, which starts an application in a new session. */
export async function openTaskList(page: Page): Promise<void> {
  await page.goto('/apply');
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Your beekeeping licence application',
    }),
  ).toBeVisible();
}

/** The task list row whose text includes `task`. */
export function taskRow(page: Page, task: string): Locator {
  return page.locator('.govuk-task-list__item', { hasText: task });
}

/** From the task list, opens a task's question page by its link. */
export async function openTask(
  page: Page,
  task: string,
  heading: string,
): Promise<void> {
  await page.getByRole('link', { name: task }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: heading }),
  ).toBeVisible();
}

export async function saveAndContinue(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Save and continue' }).click();
}

/** On the "About you" page, gives valid answers and saves them. */
export async function answerAboutYou(page: Page): Promise<void> {
  await page.getByLabel('Full name').fill('Ada Lovelace');
  await page.getByLabel('Email address').fill('ada@example.com');
  await page.getByLabel('Day').fill('10');
  await page.getByLabel('Month').fill('12');
  await page.getByLabel('Year').fill('1985');
  await saveAndContinue(page);
}

/** On the "Your apiary" page, fills in valid answers without saving them. */
export async function fillApiary(page: Page): Promise<void> {
  await page.getByLabel('Building and street').fill('1 Orchard Lane');
  await page.getByLabel('Town or city').fill('Hiveton');
  await page.getByLabel('Postcode').fill('AB1 2CD');
  await page.getByLabel('Region').selectOption('South West England');
  await page.getByLabel('Out apiary').check();
  await page.getByLabel('How many hives are at the apiary?').fill('12');
}

/** On the "Your bees" page, fills in valid answers without saving them. */
export async function fillBees(page: Page): Promise<void> {
  await page.getByLabel('Honey bees').check();
  await page.getByLabel('Mason bees').check();
  await page.getByLabel('1 to 5 years').check();
  await page
    .getByRole('group', {
      name: 'Has a bee inspector visited your apiary before?',
    })
    .getByLabel('Yes')
    .check();
  await page
    .getByLabel('If an inspector has visited, what did they find?')
    .fill('Visited in May 2025. No disease found.');
}

export const SITE_PLAN = {
  name: 'site-plan.pdf',
  mimeType: 'application/pdf',
  buffer: Buffer.from('%PDF-1.4 site plan'),
};

/** On the "Upload a site plan" page, chooses a valid file without saving it. */
export async function chooseSitePlan(page: Page): Promise<void> {
  await page.getByLabel('Upload a file').setInputFiles(SITE_PLAN);
}

/** Completes every task from the task list, returning to it each time. */
export async function completeEveryTask(page: Page): Promise<void> {
  await openTask(page, 'About you', 'About you');
  await answerAboutYou(page);
  await openTask(page, 'Your apiary', 'Your apiary');
  await fillApiary(page);
  await saveAndContinue(page);
  await openTask(page, 'Your bees', 'Your bees');
  await fillBees(page);
  await saveAndContinue(page);
  await openTask(page, 'Site plan', 'Upload a site plan');
  await chooseSitePlan(page);
  await saveAndContinue(page);
}

/** From the task list with every task completed, opens the check-answers page. */
export async function openCheckAnswers(page: Page): Promise<void> {
  await page.getByRole('link', { name: 'Check your answers' }).click();
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Check your answers before sending your application',
    }),
  ).toBeVisible();
}

/** On the check-answers page, accepts the declaration and sends the application. */
export async function acceptAndSend(page: Page): Promise<void> {
  await page
    .getByLabel('I confirm that the information I have given is correct')
    .check();
  await page.getByRole('button', { name: 'Accept and send' }).click();
}

/** Walks the whole journey from the start page to the confirmation page. */
export async function submitApplication(page: Page): Promise<void> {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start now' }).click();
  await completeEveryTask(page);
  await openCheckAnswers(page);
  await acceptAndSend(page);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Application submitted' }),
  ).toBeVisible();
}

/** Signs in on the sign-in page, which opens the list of applications. */
export async function signIn(page: Page): Promise<void> {
  await page.getByLabel('Email address').fill('someone@example.com');
  await page.getByLabel('Password', { exact: true }).fill('any password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Your applications' }),
  ).toBeVisible();
}

/** In a new session, opens the list of applications by signing in. */
export async function openApplications(page: Page): Promise<void> {
  await page.goto('/applications');
  await signIn(page);
}
