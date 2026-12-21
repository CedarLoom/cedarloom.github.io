// Prints every page of every live CedarLoom docs site, one per line, for the daily link check of links.yml.
import {docsSites, sitePages} from './sources.mts';

const pages = (await Promise.all((await docsSites()).map(sitePages))).flat();
console.log([...new Set(pages)].join('\n'));
