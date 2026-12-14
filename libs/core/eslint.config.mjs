import nx from '@nx/eslint-plugin';
import jsoncEslintParser from 'jsonc-eslint-parser';
import baseConfig from '../../eslint.config.mjs';

export default [
  ...baseConfig,
  ...nx.configs['flat/angular'],
  {
    files: ['**/*.ts'],
    rules: {
      // Core directives are base classes with no selector; a selector added later
      // takes the package prefix, as an element or an attribute.
      '@angular-eslint/directive-selector': [
        'error',
        [
          { type: 'element', prefix: 'ngx-uk', style: 'kebab-case' },
          { type: 'attribute', prefix: 'ngxUk', style: 'camelCase' },
        ],
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'ngx-uk', style: 'kebab-case' },
      ],
      // The no-op value accessor keeps the ControlValueAccessor parameters it ignores.
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_' },
      ],
    },
  },
  {
    // Test hosts and test subclasses of the abstract base directives are throwaway
    // declarations: they keep the Angular 22 migration's Eager strategy and use the
    // element names of the thing under test, not the library prefix.
    files: ['**/*.spec.ts'],
    rules: {
      '@angular-eslint/prefer-on-push-component-change-detection': 'off',
      '@angular-eslint/component-selector': 'off',
      '@angular-eslint/directive-selector': 'off',
    },
  },
  ...nx.configs['flat/angular-template'],
  {
    files: ['**/*.json'],
    rules: {
      '@nx/dependency-checks': [
        'error',
        {
          ignoredFiles: ['{projectRoot}/eslint.config.{js,cjs,mjs}'],
        },
      ],
    },
    languageOptions: {
      parser: jsoncEslintParser,
    },
  },
];
