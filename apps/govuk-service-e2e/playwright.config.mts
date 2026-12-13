import { workspaceRoot } from '@nx/devkit';
import { nxE2EPreset } from '@nx/playwright/preset';
import { defineConfig, devices } from '@playwright/test';

/**
 * The run starts its own `govuk-service` dev server on this port and stops it
 * afterwards. The port is not Angular's default, so a server a developer left
 * running on 4200 is never the one under test.
 */
const port = 4300;
const baseURL = `http://localhost:${port}`;

/**
 * Report, video, trace and screenshots go under `dist/.playwright/`, which
 * Git ignores. Video and trace are kept for every test, passing or failing,
 * because the pull request shows them. The journey test saves its screenshots
 * under `journey-screenshots/{project}/` beside the test output.
 */
export default defineConfig({
  ...nxE2EPreset(import.meta.dirname, {
    testDir: './src',
    openHtmlReport: 'never',
  }),
  use: {
    baseURL,
    trace: 'on',
    video: 'on',
  },
  webServer: {
    command: `npx nx run govuk-service:serve --port=${port}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 180_000,
    cwd: workspaceRoot,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      // The whole journey again at phone width, where the service navigation
      // collapses behind its "Menu" button.
      name: 'phone',
      testMatch: 'journey.spec.ts',
      use: { ...devices['Pixel 7'] },
    },
  ],
});
