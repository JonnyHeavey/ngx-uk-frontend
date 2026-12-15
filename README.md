# UK Public Service Angular Libraries

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Introduction

This monorepo contains a collection of libraries which implement/wrap existing UK public service design systems, making it easier to create compliant public service applications with Angular.

## Available Libraries

| Library                 | Description                                                                    | Status                          | NPM Link                                                                     |
| ----------------------- | ------------------------------------------------------------------------------ | ------------------------------- | ---------------------------------------------------------------------------- |
| `ngx-govuk-frontend`    | Angular components for the GOV.UK Design System                                | Published                       | [ngx-govuk-frontend](https://www.npmjs.com/package/ngx-govuk-frontend)       |
| `ngx-govscot-frontend`  | Angular components for the Scottish Government Design System                   | Published as 0.0.x pre-releases | [ngx-govscot-frontend](https://www.npmjs.com/package/ngx-govscot-frontend)   |
| `ngx-nhsuk-frontend`    | Angular components for the NHS.UK Design System                                | Placeholder with no components  | [ngx-nhsuk-frontend](https://www.npmjs.com/package/ngx-nhsuk-frontend)       |
| `@ngx-uk-frontend/core` | Base directives and form utilities that the design system libraries build upon | Published                       | [@ngx-uk-frontend/core](https://www.npmjs.com/package/@ngx-uk-frontend/core) |

## Demonstration service

`apps/govuk-service` is a fictional GOV.UK service, "Apply for a beekeeping licence", built with `ngx-govuk-frontend`. A visitor applies for a licence, checks and sends the answers, signs in, and finds the application in a list of applications. Each component that `ngx-govuk-frontend` exports appears on at least one page.

The service has no back end. It keeps the answers in the browser's session storage. Any valid email address with any password signs in.

To start the service, run this command and open <http://localhost:4200>:

```bash
npx nx serve govuk-service
```

To run the browser tests, run this command:

```bash
npx nx e2e govuk-service-e2e
```

The browser tests use Playwright and run an axe accessibility check on each page. One test walks the whole service, on a desktop screen and at phone width. That test saves a screenshot of each page under `dist/.playwright/apps/govuk-service-e2e/journey-screenshots/`. The HTML report, with a video and a trace of each test, is in `dist/.playwright/apps/govuk-service-e2e/playwright-report/`.

### Screenshots

The start page, with the cookie banner:

![The start page of Apply for a beekeeping licence, with the cookie banner at the top](docs/screenshots/start-page-cookie-banner.png)

The task list:

![The task list, with four sections not yet started](docs/screenshots/task-list.png)

A question page sent with no answers:

![The About you page, with an error summary and an error message on each field](docs/screenshots/question-page-errors.png)

The check answers page:

![Check your answers, with a summary card for each section and a Change link on each row](docs/screenshots/check-answers.png)

The confirmation page:

![Application submitted, with the reference number in a green panel](docs/screenshots/confirmation.png)

The list of applications, with the new application first:

![Your applications, with a table of applications, their status tags and pagination](docs/screenshots/applications.png)

The service navigation at phone width, with the menu open:

<img src="docs/screenshots/phone-navigation-menu.png" alt="The service at phone width, with the Menu button open over the navigation links" width="320">

## Development

### Prerequisites

- Node.js 24 (`npm install` installs Angular and Nx; the commands in this README run Nx through `npx`)

### Getting Started

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the demonstration service, as [Demonstration service](#demonstration-service) describes.

### Running Tests

```bash
# Run the tests of every project
npx nx run-many -t test

# Run the tests of one library
npx nx test ngx-govuk-frontend
```

## Contributing

We welcome contributions to any of the libraries in this repository. Please see the individual library READMEs for specific contribution guidelines.

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to set up, run the checks, write commit messages and release.

General contribution guidelines:

1. Check existing issues or create a new one
2. Fork the repository
3. Create a feature branch
4. Make your changes
5. Write tests
6. Submit a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [GOV.UK Design System Team](https://design-system.service.gov.uk/get-started/team/)
