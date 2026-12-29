import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, it } from 'node:test';
import { stampChangelog } from './stamp-changelog.mjs';

const CHANGELOG = 'libs/core/CHANGELOG.md';
const roots = [];

afterEach(() => {
  while (roots.length) rmSync(roots.pop(), { recursive: true, force: true });
});

function git(root, ...args) {
  return execFileSync(
    'git',
    ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args],
    { cwd: root, encoding: 'utf8' },
  );
}

function createRepo(changelog) {
  const root = mkdtempSync(join(tmpdir(), 'stamp-'));
  roots.push(root);
  git(root, 'init', '-q');
  mkdirSync(join(root, 'libs', 'core'), { recursive: true });
  if (changelog !== undefined) {
    writeFileSync(join(root, CHANGELOG), changelog);
  }
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '--allow-empty', '-m', 'init');
  return root;
}

function stamp(root, extra = {}) {
  stampChangelog({
    root,
    project: 'core',
    version: '2.1.0',
    date: new Date('2026-03-04T12:00:00Z'),
    ...extra,
  });
}

const read = (root) => readFileSync(join(root, CHANGELOG), 'utf8');
const staged = (root) => git(root, 'diff', '--cached', '--name-only').trim();
const status = (root) => git(root, 'status', '--porcelain').trim();

describe('stamping the changelog', () => {
  it('dates the Unreleased heading and stages the file', () => {
    const root = createRepo('## [2.1.0] - Unreleased\n\n- a change\n');
    stamp(root);
    assert.equal(read(root), '## [2.1.0] - 2026-03-04\n\n- a change\n');
    assert.equal(staged(root), CHANGELOG);
  });

  it('takes the date in UTC, not local time', () => {
    const root = createRepo('## [2.1.0] - Unreleased\n');
    stamp(root, { date: new Date('2026-03-05T00:30:00+01:00') });
    assert.equal(read(root), '## [2.1.0] - 2026-03-04\n');
  });

  it('keeps CRLF line endings', () => {
    const root = createRepo('## [2.1.0] - Unreleased\r\n\r\ntext\r\n');
    stamp(root);
    assert.equal(read(root), '## [2.1.0] - 2026-03-04\r\n\r\ntext\r\n');
  });

  it('dates a heading that has trailing spaces after Unreleased', () => {
    const root = createRepo('## [2.1.0] - Unreleased  \n');
    stamp(root);
    assert.equal(read(root), '## [2.1.0] - 2026-03-04  \n');
  });

  it('changes only the heading of the released version', () => {
    const root = createRepo(
      '## [3.0.0] - Unreleased\n\n## [2.1.0] - Unreleased\n\n## [2x1.0] - Unreleased\n',
    );
    stamp(root);
    assert.equal(
      read(root),
      '## [3.0.0] - Unreleased\n\n## [2.1.0] - 2026-03-04\n\n## [2x1.0] - Unreleased\n',
    );
  });

  it('leaves a dated heading as it is', () => {
    const root = createRepo('## [2.1.0] - 2026-01-02\n');
    stamp(root);
    assert.equal(read(root), '## [2.1.0] - 2026-01-02\n');
    assert.equal(status(root), '');
  });

  it('refuses a changelog with no entry for the version', () => {
    const root = createRepo('## [2.0.0] - Unreleased\n');
    assert.throws(() => stamp(root), /no "Unreleased" or dated heading/);
    assert.equal(status(root), '');
  });

  it('refuses a heading with text after the status', () => {
    const changelog = '## [2.1.0] - Unreleased (beta)\n';
    const root = createRepo(changelog);
    assert.throws(() => stamp(root), /no "Unreleased" or dated heading/);
    assert.equal(read(root), changelog);
    assert.equal(status(root), '');
  });

  it('skips a library with no changelog', () => {
    const root = createRepo(undefined);
    stamp(root);
    assert.equal(existsSync(join(root, CHANGELOG)), false);
    assert.equal(status(root), '');
  });

  it('writes and stages nothing on a dry run, and logs the new heading', (t) => {
    const log = t.mock.method(console, 'log');
    const root = createRepo('## [2.1.0] - Unreleased\n');
    stamp(root, { dryRun: true });
    assert.equal(read(root), '## [2.1.0] - Unreleased\n');
    assert.equal(status(root), '');
    assert.match(
      log.mock.calls.map((call) => call.arguments.join(' ')).join('\n'),
      /## \[2\.1\.0\] - 2026-03-04/,
    );
  });
});
