import playwright from 'eslint-plugin-playwright';
import baseConfig from '../../eslint.config.mjs';

export default [
  playwright.configs['flat/recommended'],
  ...baseConfig,
  {
    files: ['**/*.ts'],
    rules: {
      // The axe fixture asserts, so a test that only calls it has an assertion.
      'playwright/expect-expect': [
        'warn',
        { assertFunctionNames: ['expectNoAxeViolations'] },
      ],
    },
  },
];
