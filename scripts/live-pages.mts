// Prints every page of every live CedarLoom docs site, one per line, for the daily link check of links.yml. A site whose
// pages cannot be listed is reported and fails the run, after the pages of the others are printed.
import {docsSites, sitePages} from './sources.mts';

const results = await Promise.allSettled((await docsSites()).map(sitePages));
const pages = results.flatMap((result) => (result.status === 'fulfilled' ? result.value : []));
console.log([...new Set(pages)].join('\n'));
for (const result of results) {
  if (result.status === 'rejected') {
    console.error(String(result.reason));
    process.exitCode = 1;
  }
}
