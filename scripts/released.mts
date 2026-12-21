// Run hourly by .github/workflows/released.yml: compares the release tags the live site shows (its releases.json,
// written by scripts/sources.mts) with each repository's newest release, and prints `build=true` to GITHUB_OUTPUT when
// one differs, so the workflow starts the Pages build. A repository whose newest release cannot be read is reported and
// fails the run, after the output of the others is written.
import {appendFile} from 'node:fs/promises';
import {get, newestTag, newReleases} from './sources.mts';

const shown: Record<string, string> = await (await get('https://cedarloom.github.io/releases.json')).json();
const repos = Object.keys(shown);
const results = await Promise.allSettled(repos.map(newestTag));
const newest = Object.fromEntries(results.flatMap((result, i) => (result.status === 'fulfilled' ? [[repos[i], result.value]] : [])));
const read = Object.fromEntries(Object.entries(shown).filter(([repo]) => repo in newest));
const changed = newReleases(read, newest);
console.log(changed.length ? `New releases:\n${changed.join('\n')}` : 'No new release');
const output = process.env.GITHUB_OUTPUT;
if (output) await appendFile(output, `build=${changed.length > 0}\n`);
for (const result of results) {
  if (result.status === 'rejected') {
    console.error(String(result.reason));
    process.exitCode = 1;
  }
}
