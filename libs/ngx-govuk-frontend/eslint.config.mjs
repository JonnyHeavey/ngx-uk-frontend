import nx from '@nx/eslint-plugin';
import jsoncEslintParser from 'jsonc-eslint-parser';
import baseConfig from '../../eslint.config.mjs';

export default [
  ...baseConfig,
  ...nx.configs['flat/angular'],
  {
    files: ['**/*.ts'],
    rules: {
      // Directives that mark content children are elements, as the components are.
      '@angular-eslint/directive-selector': [
        'error',
        [
          { type: 'element', prefix: 'ngx-govuk', style: 'kebab-case' },
          { type: 'attribute', prefix: 'ngxGovUk', style: 'camelCase' },
        ],
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: 'ngx-govuk',
          style: 'kebab-case',
        },
      ],
    },
  },
  {
    files: ['**/*.spec.ts'],
    rules: {
      '@angular-eslint/prefer-inject': 'off',
      // Test hosts keep the Angular 22 migration's Eager strategy: tests set plain
      // properties on them and then call detectChanges.
      '@angular-eslint/prefer-on-push-component-change-detection': 'off',
    },
  },
  ...nx.configs['flat/angular-template'],
  {
    files: ['**/*.json'],
    rules: {
      // Spec helpers under src/testing are not shipped, so their test-only packages are not peers.
      // govuk-frontend is a peer for its styles and assets, which no source file imports.
      // The core peer range can name a core version that libs/core reaches only at the
      // next core release, which this rule flags. The release preflight checks that range.
      '@nx/dependency-checks': [
        'warn',
        {
          ignoredFiles: ['{projectRoot}/src/testing/**'],
          ignoredDependencies: ['govuk-frontend', '@ngx-uk-frontend/core'],
        },
      ],
    },
    languageOptions: {
      parser: jsoncEslintParser,
    },
  },
  {
    ignores: ['storybook-static'],
  },
];
