import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, it } from 'node:test';
import {
  PreflightError,
  assertValidInputs,
  resolveVersion,
  runPreflight,
} from './preflight.mjs';

const CORE = '@ngx-uk-frontend/core';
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

function writeJson(root, relativePath, value) {
  mkdirSync(join(root, relativePath, '..'), { recursive: true });
  writeFileSync(join(root, relativePath), JSON.stringify(value));
}

// A throwaway repo with committed libraries, so no test reads this repo's
// versions or the network. Pass `changelogs` as { project: text } to add them.
function createRepo({ versions = {}, peerRange = '^2.0.0', changelogs = {} }) {
  const root = mkdtempSync(join(tmpdir(), 'preflight-'));
  roots.push(root);
  git(root, 'init', '-q');
  const all = { core: '2.0.0', 'ngx-govuk-frontend': '3.0.0', ...versions };
  for (const [project, version] of Object.entries(all)) {
    const manifest = { name: project, version };
    if (project !== 'core') manifest.peerDependencies = { [CORE]: peerRange };
    writeJson(root, `libs/${project}/package.json`, manifest);
  }
  for (const [project, text] of Object.entries(changelogs)) {
    writeFileSync(join(root, 'libs', project, 'CHANGELOG.md'), text);
  }
  writeFileSync(join(root, 'LICENSE'), 'MIT');
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '-m', 'init');
  return root;
}

const published = () => 'published';
const notPublished = () => 'not-published';

function preflight(root, project, requested, extra = {}) {
  return runPreflight({
    root,
    project,
    requested,
    lookUpCore: published,
    ...extra,
  });
}

function assertRejects(fn, pattern) {
  assert.throws(fn, (error) => {
    assert.ok(error instanceof PreflightError, String(error));
    assert.match(error.message, pattern);
    return true;
  });
}

describe('version input', () => {
  for (const accepted of ['4.0.0', '4.0.0-rc.1', 'major', 'minor', 'patch']) {
    it(`accepts ${accepted}`, () => {
      assert.doesNotThrow(() => assertValidInputs('core', accepted));
    });
  }

  const rejected = {
    'two-part version': '4.0',
    'dist-tag word': 'latest',
    'v prefix': 'v2.0.0',
    'build metadata': '1.0.0+build',
    'leading zero': '02.0.0',
    'trailing newline': '4.0.0\n',
    'embedded newline': '4.0.0\nfoo=bar',
    'shell metacharacters': '4.0.0; rm -rf /',
    'command substitution': '$(id)',
    empty: '',
  };
  for (const [name, value] of Object.entries(rejected)) {
    it(`rejects ${name}`, () => {
      assertRejects(() => assertValidInputs('core', value), /must be X\.Y\.Z/);
    });
  }

  it('rejects an unknown project', () => {
    assertRejects(() => assertValidInputs('other', '1.0.0'), /not one of/);
  });
});

describe('keyword resolution', () => {
  it('bumps from the current version', () => {
    assert.equal(resolveVersion('0.0.6', 'patch'), '0.0.7');
    assert.equal(resolveVersion('1.2.3', 'minor'), '1.3.0');
    assert.equal(resolveVersion('1.2.3', 'major'), '2.0.0');
  });

  it('returns an explicit version unchanged', () => {
    assert.equal(resolveVersion('1.2.3', '4.0.0-rc.1'), '4.0.0-rc.1');
  });
});

describe('version must be greater', () => {
  it('rejects an equal version when there is no tag', () => {
    const root = createRepo({});
    assertRejects(
      () => preflight(root, 'core', '2.0.0'),
      /not greater than the current core version 2\.0\.0\. Choose a greater version\./,
    );
  });

  it('rejects a lower version', () => {
    const root = createRepo({});
    assertRejects(() => preflight(root, 'core', '1.9.0'), /not greater/);
  });

  it('rejects a tag that exists while the manifest is at another version', () => {
    const root = createRepo({
      changelogs: { core: '## [2.1.0] - 2026-01-02\n' },
    });
    git(root, 'tag', 'core@2.1.0');
    assertRejects(
      () => preflight(root, 'core', '2.1.0'),
      /tag core@2\.1\.0 already exists .*Delete the tag/,
    );
  });
});

describe('changelog check', () => {
  const release = (changelog, requested = '2.1.0') => {
    const root = createRepo({
      changelogs: changelog === undefined ? {} : { core: changelog },
    });
    return preflight(root, 'core', requested);
  };

  it('accepts a dated entry', () => {
    const result = release('## [2.1.0] - 2026-01-02\n');
    assert.deepEqual(result, { version: '2.1.0', already_versioned: false });
  });

  it('accepts an Unreleased entry, which the release dates', () => {
    assert.equal(release('## [2.1.0] - Unreleased\n').version, '2.1.0');
  });

  it('rejects a heading that is neither Unreleased nor dated', () => {
    assertRejects(
      () => release('## [2.1.0] - soon\n'),
      /no "Unreleased" or dated heading/,
    );
  });

  it('rejects a changelog without the version', () => {
    assertRejects(
      () => release('## [2.0.0] - 2025-01-02\n'),
      /no "Unreleased" or dated heading/,
    );
  });

  it('skips the check when the library has no changelog', () => {
    assert.equal(release(undefined).version, '2.1.0');
  });

  it('matches the dots of a prerelease version literally', () => {
    const result = release('## [2.1.0-rc.1] - 2026-01-02\n', '2.1.0-rc.1');
    assert.equal(result.version, '2.1.0-rc.1');
    assertRejects(
      () => release('## [2.1.0-rcX1] - 2026-01-02\n', '2.1.0-rc.1'),
      /no "Unreleased" or dated heading/,
    );
  });
});

describe('dependant libraries', () => {
  const changelogs = { 'ngx-govuk-frontend': '## [3.1.0] - 2026-01-02\n' };

  it('rejects a peer range that does not accept core', () => {
    const root = createRepo({ peerRange: '^1.0.0', changelogs });
    assertRejects(
      () => preflight(root, 'ngx-govuk-frontend', '3.1.0'),
      /peer range .* does not accept core 2\.0\.0/,
    );
  });

  it('rejects a manifest with no peer entry for core', () => {
    const root = createRepo({ changelogs });
    writeJson(root, 'libs/ngx-govuk-frontend/package.json', {
      name: 'x',
      version: '3.0.0',
    });
    assertRejects(
      () => preflight(root, 'ngx-govuk-frontend', '3.1.0'),
      /no peerDependencies entry/,
    );
  });

  it('rejects a core version that is not on npm', () => {
    const root = createRepo({ changelogs });
    assertRejects(
      () =>
        preflight(root, 'ngx-govuk-frontend', '3.1.0', {
          lookUpCore: notPublished,
        }),
      /is not on npm\. Release core first/,
    );
  });

  it('skips the registry lookup when asked', () => {
    const root = createRepo({ changelogs });
    const result = preflight(root, 'ngx-govuk-frontend', '3.1.0', {
      lookUpCore: () => assert.fail('registry was queried'),
      skipRegistryCheck: true,
    });
    assert.equal(result.version, '3.1.0');
  });
});

describe('resuming a failed release', () => {
  // The manifest is already at 3.0.0 and the tag exists, as after a run that
  // pushed the tag and failed before publishing.
  const tagged = () => {
    const root = createRepo({});
    git(root, 'tag', 'ngx-govuk-frontend@3.0.0');
    return root;
  };

  it('resumes when the library and LICENSE are unchanged since the tag', () => {
    const root = tagged();
    writeJson(root, 'libs/core/package.json', {
      name: 'core',
      version: '2.0.1',
    });
    writeFileSync(join(root, 'README.md'), 'unrelated change');
    git(root, 'add', '-A');
    git(root, 'commit', '-q', '-m', 'unrelated');
    assert.deepEqual(preflight(root, 'ngx-govuk-frontend', '3.0.0'), {
      version: '3.0.0',
      already_versioned: true,
    });
  });

  it('skips the changelog check on a resume', () => {
    const root = createRepo({
      changelogs: {
        'ngx-govuk-frontend': '## [3.0.0] - Unreleased\n',
      },
    });
    git(root, 'tag', 'ngx-govuk-frontend@3.0.0');
    const result = preflight(root, 'ngx-govuk-frontend', '3.0.0');
    assert.equal(result.already_versioned, true);
  });

  it('refuses when the library changed since the tag', () => {
    const root = tagged();
    mkdirSync(join(root, 'libs/ngx-govuk-frontend/src'));
    writeFileSync(join(root, 'libs/ngx-govuk-frontend/src/a.ts'), 'export {};');
    git(root, 'add', '-A');
    git(root, 'commit', '-q', '-m', 'change the library');
    assertRejects(
      () => preflight(root, 'ngx-govuk-frontend', '3.0.0'),
      /has changed since tag ngx-govuk-frontend@3\.0\.0.*Release a greater version/,
    );
  });

  it('refuses when only the root LICENSE changed since the tag', () => {
    const root = tagged();
    writeFileSync(join(root, 'LICENSE'), 'Apache');
    git(root, 'add', '-A');
    git(root, 'commit', '-q', '-m', 'relicense');
    assertRejects(
      () => preflight(root, 'ngx-govuk-frontend', '3.0.0'),
      /has changed since tag/,
    );
  });

  it('does not resume from a keyword, which resolves past the tagged version', () => {
    const root = tagged();
    assert.deepEqual(preflight(root, 'ngx-govuk-frontend', 'patch'), {
      version: '3.0.1',
      already_versioned: false,
    });
  });
});
