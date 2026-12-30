import {fileExists} from '@form8ion/core';
import {loadPackageJson} from '@form8ion/javascript-core';

import any from '@travi/any';
import {expect, it, describe, vi} from 'vitest';
import {when} from 'vitest-when';

import determineIfSemanticReleaseIsConfigured from './tester.js';

vi.mock('@form8ion/core');
vi.mock('@form8ion/javascript-core');

describe('semantic-release predicate', () => {
  const projectRoot = any.string();

  it('should return `true` when semantic-release is configured for the project', async () => {
    when(loadPackageJson)
      .calledWith({projectRoot})
      .thenResolve({...any.simpleObject(), version: '0.0.0-semantically-released'});

    expect(await determineIfSemanticReleaseIsConfigured({projectRoot})).toBe(true);
    expect(fileExists).not.toHaveBeenCalled();
  });

  it('should recognize a release configuration in package.json with a published version', async () => {
    when(loadPackageJson).calledWith({projectRoot}).thenResolve({version: '1.2.3', release: {branches: ['main']}});

    expect(await determineIfSemanticReleaseIsConfigured({projectRoot})).toBe(true);
    expect(fileExists).not.toHaveBeenCalled();
  });

  it.each([
    '.releaserc', '.releaserc.json', '.releaserc.yaml', '.releaserc.yml',
    '.releaserc.js', '.releaserc.cjs', '.releaserc.mjs', '.releaserc.ts',
    'release.config.js', 'release.config.cjs', 'release.config.mjs', 'release.config.ts'
  ])('should recognize %s with a published version', async configFile => {
    when(loadPackageJson).calledWith({projectRoot}).thenResolve({version: '1.2.3'});
    fileExists.mockImplementation(async path => path === `${projectRoot}/${configFile}`);

    expect(await determineIfSemanticReleaseIsConfigured({projectRoot})).toBe(true);
  });

  it('should ignore unrelated release metadata when no config file exists', async () => {
    when(loadPackageJson).calledWith({projectRoot}).thenResolve({version: '1.2.3', release: 'stable'});
    fileExists.mockResolvedValue(false);

    expect(await determineIfSemanticReleaseIsConfigured({projectRoot})).toBe(false);
  });

  it('should return `false` when semantic-release is not configured for the project', async () => {
    when(loadPackageJson).calledWith({projectRoot}).thenResolve(any.simpleObject());
    fileExists.mockResolvedValue(false);

    expect(await determineIfSemanticReleaseIsConfigured({projectRoot})).toBe(false);
  });
});
