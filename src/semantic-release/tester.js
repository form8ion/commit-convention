import {fileExists} from '@form8ion/core';
import {loadPackageJson} from '@form8ion/javascript-core';

const configFiles = [
  '.releaserc', '.releaserc.json', '.releaserc.yaml', '.releaserc.yml',
  ...['js', 'cjs', 'mjs', 'ts'].flatMap(extension => [`.releaserc.${extension}`, `release.config.${extension}`])
];

export default async function semanticReleaseInUse({projectRoot}) {
  const {version, release} = await loadPackageJson({projectRoot});

  if ('0.0.0-semantically-released' === version) return true;
  if (release && 'object' === typeof release && !Array.isArray(release)) return true;

  return configFiles.reduce(
    async (found, file) => await found || fileExists(`${projectRoot}/${file}`),
    false
  );
}
