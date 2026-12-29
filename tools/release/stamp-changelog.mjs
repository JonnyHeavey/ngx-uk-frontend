// Dates the changelog heading of the version being released, and stages the file
// so that the release commit nx makes next includes it.
// Input comes from env: PROJECT, RELEASE_VERSION; --dry-run writes nothing.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const defaultRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

function changelogPath(project) {
  return `libs/${project}/CHANGELOG.md`;
}

// Group 1 is the heading up to its date; group 2 is "Unreleased" or that date.
function headingPattern(version) {
  const escaped = version.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(
    `^(## \\[${escaped}\\] - )(Unreleased|\\d{4}-\\d{2}-\\d{2})(?=[^\\S\\n]*$)`,
    'm',
  );
}

export function readChangelogEntry({ root, project, version }) {
  const path = join(root, changelogPath(project));
  if (!existsSync(path)) return { status: 'no-changelog' };
  const text = readFileSync(path, 'utf8');
  const heading = headingPattern(version).exec(text);
  if (!heading) return { status: 'no-entry' };
  const status = heading[2] === 'Unreleased' ? 'unreleased' : 'dated';
  return { status, path, text };
}

export function stampChangelog({
  root = defaultRoot,
  project,
  version,
  date = new Date(),
  dryRun = false,
}) {
  const file = changelogPath(project);
  const entry = readChangelogEntry({ root, project, version });
  if (entry.status === 'no-changelog') {
    console.log(
      `::notice::libs/${project} has no CHANGELOG.md, so nothing is dated.`,
    );
    return;
  }
  if (entry.status === 'no-entry') {
    throw new Error(
      `${file} has no "Unreleased" or dated heading for ${version}.`,
    );
  }
  if (entry.status === 'dated') {
    console.log(`${file}: the ${version} heading already has a date.`);
    return;
  }
  const day = date.toISOString().slice(0, 10);
  const heading = `## [${version}] - ${day}`;
  if (dryRun) {
    console.log(`Dry run: ${file} would get the heading "${heading}".`);
    return;
  }
  writeFileSync(
    entry.path,
    entry.text.replace(headingPattern(version), `$1${day}`),
  );
  execFileSync('git', ['add', '--', file], { cwd: root });
  console.log(`${file}: dated the heading "${heading}".`);
}

function main() {
  try {
    stampChangelog({
      project: process.env.PROJECT ?? '',
      version: process.env.RELEASE_VERSION ?? '',
      dryRun: process.argv.includes('--dry-run'),
    });
  } catch (error) {
    console.error(`::error::${error.message}`);
    process.exit(1);
  }
}

if (import.meta.main) main();
