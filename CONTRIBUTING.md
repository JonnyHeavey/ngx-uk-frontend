# Contributing

Thank you for helping. Bug reports, fixes, documentation and feature proposals are welcome. Report a bug or propose a feature in the [issue tracker](https://github.com/JonnyHeavey/ngx-uk-frontend/issues). A good bug report has a short summary, the steps to reproduce, what you expected, and what happened instead.

This guide is for contributors and for the maintainer who releases.

## Set up

The repo is an Nx workspace. The libraries are in `libs/` and the demonstration services are in `apps/`. It needs the Node version in `.nvmrc`.

```bash
nvm use
npm ci
```

## Change the code

1. Fork the repo and create your branch from `main`.
2. Make your change. A change to library behaviour must come with a test.
3. Run the checks below until they pass.
4. Open a pull request against `main` and describe the change. Link the issue it addresses.

### Commands

| Command                               | What it does                                                       |
| ------------------------------------- | ------------------------------------------------------------------ |
| `npm run format:check`                | Check formatting of the paths that the `format:check` script lists |
| `npx nx affected -t lint test build`  | Lint, test and build the projects that your change affects         |
| `npx nx run-many -t lint test build`  | Lint, test and build every project                                 |
| `npx nx test ngx-govuk-frontend`      | Run the Jest tests of one project                                  |
| `npx nx build ngx-govuk-frontend`     | Build one library into `dist/libs/ngx-govuk-frontend`              |
| `npx nx serve govuk-service`          | Serve the GOV.UK demonstration service on port 4200                |
| `npx nx serve govscot-service`        | Serve the GOV.SCOT demonstration service                           |
| `npx nx e2e govuk-service-e2e`        | Run the browser tests of the GOV.UK service                        |
| `npx nx storybook ngx-govuk-frontend` | Serve Storybook                                                    |
| `npx prettier --write <paths>`        | Format files; use the paths from the `format:check` script         |

CI runs `npm run format:check`, `npx nx affected -t lint test build`, `npx nx affected -t e2e` and `npx nx build-storybook ngx-govuk-frontend` on every pull request. Install the browser once with `npx playwright install chromium` before the first e2e run.

### Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org/).

- Types: `feat`, `fix`, `docs`, `refactor`, `test`, `build`, `ci`, `chore` and `style`.
- Scope: the component, library or app that the change touches, for example `button`, `form-utils`, `core`, `govuk-service`, `changelog` or `readme`. A change to the workspace has no scope.
- A breaking change to a library's public API carries `!` after the type and scope, and a `BREAKING CHANGE:` footer that says what to change. For example, `fix(button,summary-list,task-list)!: rename the routerLink input to link`.

Write each subject for a reader of the GitHub Release notes.

### Changelogs

`libs/core/CHANGELOG.md` and `libs/ngx-govuk-frontend/CHANGELOG.md` follow [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Write them by hand. Put a change under the heading of the next version, which reads `## [X.Y.Z] - Unreleased` until release. `libs/ngx-govscot-frontend` has no changelog.

## Releasing

Only the maintainer releases. The release is a manual GitHub Actions workflow, `.github/workflows/release.yml`. No push, tag or merge starts it. It releases one library per run: `core` (`@ngx-uk-frontend/core`), `ngx-govuk-frontend` or `ngx-govscot-frontend`.

### One-time setup

- On npmjs.com, for each of the three packages, register a trusted publisher. Use GitHub Actions, user `JonnyHeavey`, repository `ngx-uk-frontend`, workflow filename `release.yml` (the filename only) and no environment. Allow the `npm publish` action. The repo holds no npm token or secret. See [trusted publishing](https://docs.npmjs.com/trusted-publishers).
- npm does not validate the entry when you save it. Register each package's entry shortly before that package's first release from the workflow. An entry expires if its package has no successful publish within two days, and you must then register it again.
- The workflow pushes the release commit and tag to `main` with the workflow token. `main` must accept direct pushes from GitHub Actions; a ruleset that requires pull requests on `main` would block the release.

### Release a library

1. If the library has a changelog, check that it has the `Unreleased` heading for the version. If a dependant needs a newer core, edit its `@ngx-uk-frontend/core` peer range in `libs/<library>/package.json`.
2. If step 1 needs a change, merge it to `main` through a pull request.
3. In the Actions tab, run the Release workflow on `main`. On any other branch the job is skipped and does nothing. Set these inputs:
   - `project`: `core`, `ngx-govuk-frontend` or `ngx-govscot-frontend`.
   - `version`: an explicit `X.Y.Z` (optionally with a prerelease such as `4.0.0-rc.1`), or `major`, `minor` or `patch`. A keyword resolves from the version in the library's `package.json`.
   - `dry-run`: on by default.
4. Check that the dry run passed and that it shows the version, tag and GitHub Release notes you expect.
5. Run the workflow again with `dry-run` off.

Release `core` first when it has changed, then the dependant.

### What the workflow checks

Before the format, lint, test and build steps (the gates), `tools/release/preflight.mjs` checks these points:

- `project` and `version` are valid.
- The version is greater than the current one.
- No tag `<project>@<version>` exists.
- The library's `CHANGELOG.md` has an `Unreleased` or dated heading for the version. A library with no `CHANGELOG.md` skips this check with a notice.
- For a dependant, the peer range accepts the version in `libs/core/package.json`, and that core version is on npm.

A run that resumes a failed release skips the greater-than, tag and changelog checks, and checks instead that the library is unchanged since the tag; see If a run fails after the tag.

### What a real run does

1. Runs the tests of the release scripts, then the preflight checks.
2. Runs the format check, then lint, test and build of every project.
3. If the version's changelog heading reads `Unreleased`, dates it with the UTC date of the run. Then runs `nx release <version> --projects=<project> --skip-publish`. This writes the version to the library's `package.json`, commits that file, with the changelog if this step dated it, tags `<project>@<version>`, pushes to `main` and creates the GitHub Release.
4. Builds the library fresh.
5. Runs `nx release publish`, which publishes `dist/libs/<project>` to npm with provenance, through trusted publishing.

A dry run shows the version, commit, tag and GitHub Release notes that Nx would create, and logs the changelog heading that the run would write. It writes nothing, so its build and publish steps report the old version.

Nx generates the GitHub Release notes from the Conventional Commits since the library's last `<project>@<version>` tag.

### If a run fails after the tag

If a run fails after it pushed the tag, for example at publish, run the workflow again. The rerun resumes only when all of these hold:

- `version` is the explicit `X.Y.Z` that the failed run tagged, even if that run used a keyword.
- The tag `<project>@<version>` exists, and the library's `package.json` is at that version.
- `libs/<project>` and the root `LICENSE` are unchanged since the tag.

A resumed run skips the versioning step, runs the gates again, then builds and publishes. If the library or `LICENSE` changed since the tag, the preflight fails; release a greater version instead.

The rerun does not create the GitHub Release. If the failed run did not create it, create it by hand from the tag `<project>@<version>`.

### What the workflow does not do

- Write the changelog entries. It only dates the version's heading.
- Update a dependant's `@ngx-uk-frontend/core` peer range.
- Release, tag or publish a dependant when core is released.
- Choose the version from the commits.
- Run the e2e tests or deploy Storybook.

### Local fallback

The root scripts `release:core` and `release:govuk` run `nx release` and `nx release publish` from a machine after `npm login`. Nx asks for the version. They do not date the changelog. Before you run one, run this command with the version that you will give Nx:

```sh
PROJECT=<project> RELEASE_VERSION=<version> node tools/release/stamp-changelog.mjs
```

The command dates an `Unreleased` heading and stages the changelog, so the release commit includes it.

The root scripts skip the preflight checks, the format, lint and test gates and the fresh build, and they publish without provenance. `ngx-govscot-frontend` has no local script.

## Licence

By contributing, you agree that your contributions are licensed under the [MIT licence](LICENSE).
