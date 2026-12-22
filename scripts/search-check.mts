// Run by `npm run build` after Pagefind: opens the live index of each docs site the hub's search merges with the
// Pagefind just built, and fails when a result would not link its site. A site that starts to record its own base path
// in its index, such as /cedarloom/, would otherwise double it in the hub's results without a trace here.
import {pathToFileURL} from 'node:url';
import {docsSites, hasSearchIndex, hub, linksSite} from './sources.mts';

type Pagefind = {search(term: null): Promise<{results: {data(): Promise<{url: string}>}[]}>};
const {createInstance}: {createInstance(options: {basePath: string}): Pagefind} = await import(pathToFileURL('build/pagefind/pagefind.js').href);

for (const docs of (await docsSites()).filter((site) => site !== hub && site.startsWith(hub))) {
  if (!(await hasSearchIndex(docs))) continue;
  // A null term matches every page.
  const {results} = await createInstance({basePath: `${docs}pagefind/`}).search(null);
  const urls = await Promise.all(results.map(async (result) => (await result.data()).url));
  if (!urls.length) throw new Error(`${docs}: its search index lists no page`);
  const wrong = urls.find((url) => !linksSite(docs, url));
  if (wrong) throw new Error(`${docs}: its search result links ${wrong}`);
  console.log(`Search: ${urls.length} pages of ${docs} link it`);
}
