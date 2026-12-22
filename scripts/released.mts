// Run by .github/workflows/released.yml: for each README page the live site shows (its releases.json, written by
// scripts/sources.mts), asks whether the repository now serves its own Pages site or has a newer release, and prints
// `build=true` to GITHUB_OUTPUT when one does, so the workflow starts the Pages build. A repository that cannot be read
// is reported and fails the run, after the output of the others is written.
import {appendFile} from 'node:fs/promises';
import {get, stale} from './sources.mts';

const shown: Record<string, string> = await (await get('https://cedarloom.github.io/releases.json')).json();
const results = await Promise.allSettled(Object.entries(shown).map(([repo, tag]) => stale(repo, tag)));
const changed = results.flatMap((result) => (result.status === 'fulfilled' && result.value ? [result.value] : []));
console.log(changed.length ? `Out of date:\n${changed.join('\n')}` : 'Up to date');
const output = process.env.GITHUB_OUTPUT;
if (output) await appendFile(output, `build=${changed.length > 0}\n`);
for (const result of results) {
  if (result.status === 'rejected') {
    console.error(String(result.reason));
    process.exitCode = 1;
  }
}
