// Checks a release request in seconds, before the slow gates run.
// Input comes from env: PROJECT, VERSION; optional SKIP_REGISTRY_CHECK=true.
// Output: version and already_versioned, to $GITHUB_OUTPUT when set, else stdout.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import semver from 'semver';

const defaultRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CORE_PACKAGE = '@ngx-uk-frontend/core';
const PROJECTS = ['core', 'ngx-govuk-frontend', 'ngx-govscot-frontend'];
const DEPENDANT_PROJECTS = ['ngx-govuk-frontend', 'ngx-govscot-frontend'];
const KEYWORDS = ['major', 'minor', 'patch'];
// Strict X.Y.Z with an optional prerelease; no build metadata, no "v" prefix.
const EXPLICIT_VERSION = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

export class PreflightError extends Error {}

function readManifest(root, project) {
  const path = join(root, 'libs', project, 'package.json');
  return JSON.parse(readFileSync(path, 'utf8'));
}

export function assertValidInputs(project, version) {
  if (!PROJECTS.includes(project)) {
    throw new PreflightError(
      `project "${project}" is not one of: ${PROJECTS.join(', ')}.`,
    );
  }
  const isKeyword = KEYWORDS.includes(version);
  const isExplicit =
    EXPLICIT_VERSION.test(version) && semver.valid(version) !== null;
  if (!isKeyword && !isExplicit) {
    throw new PreflightError(
      `version "${version}" must be X.Y.Z (optionally with a prerelease such as 4.0.0-rc.1), or one of: ${KEYWORDS.join(', ')}.`,
    );
  }
}

// Nx resolves the current version from the manifest on disk, so this does too.
export function resolveVersion(currentVersion, requested) {
  return KEYWORDS.includes(requested)
    ? semver.inc(currentVersion, requested)
    : requested;
}

function tagExists(root, tag) {
  const matches = execFileSync('git', ['tag', '--list', tag], {
    cwd: root,
    encoding: 'utf8',
  });
  return matches.trim() === tag;
}

// A run that versioned, tagged and pushed but failed before publishing
// leaves the manifest at the released version and its tag in place. The rerun
// must name that version explicitly, because a keyword resolves past it.
function isAlreadyVersioned({
  root,
  project,
  requested,
  resolved,
  currentVersion,
}) {
  const isExplicit = !KEYWORDS.includes(requested);
  return (
    isExplicit &&
    currentVersion === resolved &&
    tagExists(root, `${project}@${resolved}`)
  );
}

// The resumed run builds and publishes HEAD, so HEAD must hold what the tag
// holds. The root LICENSE is packaged with every library, so it counts too.
export function assertLibraryUnchangedSinceTag({ root, project, tag }) {
  try {
    execFileSync(
      'git',
      ['diff', '--quiet', tag, 'HEAD', '--', `libs/${project}`, 'LICENSE'],
      { cwd: root, stdio: 'pipe' },
    );
  } catch (error) {
    if (error.status !== 1) throw error;
    throw new PreflightError(
      `libs/${project} or LICENSE has changed since tag ${tag}, so a rerun would publish different code under the tagged version. Release a greater version instead.`,
    );
  }
}

export function assertVersionCanBeReleased({
  root,
  project,
  resolved,
  currentVersion,
  alreadyVersioned,
}) {
  if (alreadyVersioned) {
    assertLibraryUnchangedSinceTag({
      root,
      project,
      tag: `${project}@${resolved}`,
    });
    return;
  }
  if (!semver.gt(resolved, currentVersion)) {
    throw new PreflightError(
      `version ${resolved} is not greater than the current ${project} version ${currentVersion}. Choose a greater version.`,
    );
  }
  if (tagExists(root, `${project}@${resolved}`)) {
    throw new PreflightError(
      `tag ${project}@${resolved} already exists but libs/${project}/package.json is at ${currentVersion}. Delete the tag if no release used it, or release a greater version.`,
    );
  }
}

export function assertChangelogIsDated({ root, project, resolved }) {
  const changelogPath = join(root, 'libs', project, 'CHANGELOG.md');
  if (!existsSync(changelogPath)) {
    console.log(
      `::notice::libs/${project} has no CHANGELOG.md, so the changelog check is skipped.`,
    );
    return;
  }
  const changelog = readFileSync(changelogPath, 'utf8');
  const escaped = resolved.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (
    new RegExp(`^## \\[${escaped}\\] - \\d{4}-\\d{2}-\\d{2}\\s*$`, 'm').test(
      changelog,
    )
  )
    return;
  const hasUnreleasedHeading = new RegExp(
    `^## \\[${escaped}\\] - Unreleased`,
    'm',
  ).test(changelog);
  const problem = hasUnreleasedHeading
    ? 'still says Unreleased'
    : 'has no entry for this version';
  throw new PreflightError(
    `libs/${project}/CHANGELOG.md ${problem}. Add or fix the heading "## [${resolved}] - YYYY-MM-DD" in a PR, merge it, then release.`,
  );
}

export function assertPeerRangeAcceptsCore(root, project) {
  const coreVersion = readManifest(root, 'core').version;
  const range = readManifest(root, project).peerDependencies?.[CORE_PACKAGE];
  if (!range) {
    throw new PreflightError(
      `libs/${project}/package.json has no peerDependencies entry for ${CORE_PACKAGE}.`,
    );
  }
  if (!semver.satisfies(coreVersion, range, { includePrerelease: true })) {
    throw new PreflightError(
      `${project} peer range ${CORE_PACKAGE}@"${range}" does not accept core ${coreVersion}. Update the peer range in libs/${project}/package.json in a PR, then release.`,
    );
  }
}

export function lookUpPublishedCore(version) {
  try {
    execFileSync('npm', ['view', `${CORE_PACKAGE}@${version}`, 'version'], {
      encoding: 'utf8',
      stdio: 'pipe',
    });
    return 'published';
  } catch (error) {
    const output = `${error.stdout ?? ''}${error.stderr ?? ''}`;
    if (/E404/.test(output)) return 'not-published';
    throw new PreflightError(
      `could not reach the npm registry to check ${CORE_PACKAGE}@${version}: ${(output.trim() || error.message).split('\n')[0]}`,
    );
  }
}

function assertCoreIsPublished(root, lookUpCore) {
  const coreVersion = readManifest(root, 'core').version;
  if (lookUpCore(coreVersion) === 'not-published') {
    throw new PreflightError(
      `${CORE_PACKAGE}@${coreVersion} is not on npm. Release core first, then this project.`,
    );
  }
}

function writeOutputs(outputs) {
  const lines = Object.entries(outputs).map(
    ([key, value]) => `${key}=${value}`,
  );
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join('\n')}\n`);
  }
  console.log(lines.join('\n'));
}

// `root` and `lookUpCore` are injectable so tests need no checkout or network.
export function runPreflight({
  project,
  requested,
  skipRegistryCheck,
  root = defaultRoot,
  lookUpCore = lookUpPublishedCore,
}) {
  assertValidInputs(project, requested);
  const currentVersion = readManifest(root, project).version;
  const resolved = resolveVersion(currentVersion, requested);
  const alreadyVersioned = isAlreadyVersioned({
    root,
    project,
    requested,
    resolved,
    currentVersion,
  });
  assertVersionCanBeReleased({
    root,
    project,
    resolved,
    currentVersion,
    alreadyVersioned,
  });
  // A resumed run passed the changelog check when it versioned the release.
  if (!alreadyVersioned) assertChangelogIsDated({ root, project, resolved });
  if (DEPENDANT_PROJECTS.includes(project)) {
    assertPeerRangeAcceptsCore(root, project);
    if (!skipRegistryCheck) assertCoreIsPublished(root, lookUpCore);
  }
  return { version: resolved, already_versioned: alreadyVersioned };
}

function main() {
  try {
    const outputs = runPreflight({
      project: process.env.PROJECT ?? '',
      requested: process.env.VERSION ?? '',
      skipRegistryCheck: process.env.SKIP_REGISTRY_CHECK === 'true',
    });
    writeOutputs(outputs);
  } catch (error) {
    if (!(error instanceof PreflightError)) throw error;
    console.error(`::error::${error.message}`);
    process.exit(1);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
