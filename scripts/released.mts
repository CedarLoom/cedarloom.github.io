// Run hourly by .github/workflows/released.yml: compares the release tags the live site shows (its releases.json,
// written by scripts/sources.mts) with each repository's newest release, and prints `build=true` to GITHUB_OUTPUT when
// one is newer, so the workflow starts the Pages build.
import {appendFile} from 'node:fs/promises';
import {get, newestTag, newReleases} from './sources.mts';

const shown: Record<string, string> = await (await get('https://cedarloom.github.io/releases.json')).json();
const newest = Object.fromEntries(await Promise.all(Object.keys(shown).map(async (repo) => [repo, await newestTag(repo)])));
const changed = newReleases(shown, newest);
console.log(changed.length ? `New releases:\n${changed.join('\n')}` : 'No new release');
const output = process.env.GITHUB_OUTPUT;
if (output) await appendFile(output, `build=${changed.length > 0}\n`);
