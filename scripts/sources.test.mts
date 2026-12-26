import assert from 'node:assert/strict';
import {readFile, rm} from 'node:fs/promises';
import {test} from 'node:test';
import {fetchCard, get, hasSearchIndex, linksSite, readmeLinks, searchSites, stale, withNote} from './sources.mts';

test('readmeLinks points relative links at the release tag and keeps the rest', () => {
  const tree = {
    type: 'root',
    children: [
      {type: 'link', url: 'AGENTS.md'},
      {type: 'link', url: './docs/setup.md#install'},
      {type: 'definition', url: '/LICENSE'},
      {type: 'paragraph', children: [{type: 'image', url: 'docs/images/panel.png'}, {type: 'imageReference', identifier: 'shot'}]},
      {type: 'definition', identifier: 'shot', url: 'docs/images/shot.png'},
      {type: 'link', url: '#install'},
      {type: 'link', url: 'https://cli.github.com/'},
      {type: 'link', url: 'mailto:security@example.com'},
    ],
  };
  readmeLinks({bases: {'orca-cswap.md': {repo: 'CedarLoom/orca-cswap', tag: 'v0.2.1'}}})(tree, {path: '/site/generated/readmes/orca-cswap.md'});
  assert.deepEqual(JSON.parse(JSON.stringify(tree)).children.map((n: {url?: string; children?: {url: string}[]}) => n.url ?? n.children?.[0]?.url), [
    'https://github.com/CedarLoom/orca-cswap/blob/v0.2.1/AGENTS.md',
    'https://github.com/CedarLoom/orca-cswap/blob/v0.2.1/docs/setup.md#install',
    'https://github.com/CedarLoom/orca-cswap/blob/v0.2.1/LICENSE',
    'https://raw.githubusercontent.com/CedarLoom/orca-cswap/v0.2.1/docs/images/panel.png',
    'https://raw.githubusercontent.com/CedarLoom/orca-cswap/v0.2.1/docs/images/shot.png',
    '#install',
    'https://cli.github.com/',
    'mailto:security@example.com',
  ]);
});

test('readmeLinks stops the build on raw HTML in a README', () => {
  const tree = {type: 'root', children: [{type: 'html', value: '<script>window.x=1</script>'}]};
  assert.throws(
    () => readmeLinks({bases: {'orca-cswap.md': {repo: 'CedarLoom/orca-cswap', tag: 'v0.2.1'}}})(tree, {path: '/site/generated/readmes/orca-cswap.md'}),
    {message: 'orca-cswap README at v0.2.1 has raw HTML, which this site does not publish: <script>window.x=1</script>'},
  );
});

test('withNote puts the note under a leading ATX or Setext title, or first without one', () => {
  assert.deepEqual(
    ['# orca-cswap\n\nText.\n', '\n# orca-cswap\nText.\n', 'orca-cswap\n============\n\nText.\n', 'Text.\n', 'Text.\n\n# Later\n'].map((readme) =>
      withNote(readme, 'Note.'),
    ),
    [
      '# orca-cswap\n\nNote.\n\n\nText.\n',
      '\n# orca-cswap\n\nNote.\n\nText.\n',
      'orca-cswap\n============\n\nNote.\n\n\nText.\n',
      '\nNote.\n\nText.\n',
      '\nNote.\n\nText.\n\n# Later\n',
    ],
  );
});

// Answers each URL with its body, and any other with 404.
const serve = (bodies: Record<string, unknown>) => async (input: string | URL | Request) =>
  String(input) in bodies ? Response.json(bodies[String(input)]) : new Response('', {status: 404});

test('stale names a README repository that now serves its own Pages site or has a newer release', async (t) => {
  const api = 'https://api.github.com/repos/CedarLoom';
  const release = {tag_name: 'v0.4.0'};
  t.mock.method(
    globalThis,
    'fetch',
    serve({
      [`${api}/site`]: {has_pages: true},
      [`${api}/site/deployments?environment=github-pages&per_page=5`]: [{id: 2}, {id: 1}],
      [`${api}/site/deployments/2/statuses?per_page=1`]: [{state: 'in_progress'}],
      [`${api}/site/deployments/1/statuses?per_page=1`]: [{state: 'success'}],
      [`${api}/undeployed`]: {has_pages: true},
      [`${api}/undeployed/deployments?environment=github-pages&per_page=5`]: [{id: 3}],
      [`${api}/undeployed/deployments/3/statuses?per_page=1`]: [{state: 'failure'}],
      [`${api}/undeployed/releases/latest`]: release,
      [`${api}/released`]: {has_pages: false},
      [`${api}/released/releases/latest`]: release,
    }),
  );
  assert.deepEqual(
    await Promise.all([stale('CedarLoom/site', 'v0.4.0'), stale('CedarLoom/undeployed', 'v0.4.0'), stale('CedarLoom/released', 'v0.3.5')]),
    ['CedarLoom/site now serves its own Pages site', undefined, 'CedarLoom/released v0.3.5 -> v0.4.0'],
  );
});

test('linksSite accepts a result under its site and rejects a doubled base path or another site', () => {
  const site = 'https://cedarloom.github.io/cedarloom/';
  assert.deepEqual(
    [`${site}reference/watcher`, `${site}cedarloom/reference/watcher`, 'https://cedarloom.github.io/reference/watcher'].map((url) => linksSite(site, url)),
    [true, false, false],
  );
});

test('the search merges each docs site with a Pagefind index and names each without one', async (t) => {
  t.mock.method(globalThis, 'fetch', serve({'https://cedarloom.github.io/cedarloom/pagefind/pagefind-entry.json': {}}));
  const sites = ['cedarloom', 'vault'].map((name) => ({name, label: name, repo: `CedarLoom/${name}`, description: '', docs: `https://cedarloom.github.io/${name}/`}));
  const cards = await Promise.all(sites.map(async (site) => ({...site, indexed: await hasSearchIndex(site.docs)})));
  assert.deepEqual(searchSites([...cards, {...sites[0]!, name: 'brand', page: 'brand'}]), {
    indexes: ['https://cedarloom.github.io/cedarloom/pagefind/'],
    uncovered: [{name: 'vault', docs: 'https://cedarloom.github.io/vault/'}],
  });
});

test('a product inside another repository takes its own line, and its hub address redirects to its docs', async (t) => {
  t.mock.method(globalThis, 'fetch', serve({}));
  t.after(() => rm('generated/static/inside', {recursive: true, force: true}));
  const product = {name: 'Inside', repo: 'CedarLoom/cedarloom', docs: 'https://cedarloom.github.io/cedarloom/reference/skills', main: true as const, line: 'A line'};
  assert.deepEqual(await fetchCard(product, {}), {...product, description: 'A line'});
  assert.match(await readFile('generated/static/inside/index.html', 'utf8'), /content="0; url=https:\/\/cedarloom\.github\.io\/cedarloom\/reference\/skills"/);
});

test('get tries a network error or a 5xx answer three times and a 4xx answer once', async (t) => {
  const answers = [new TypeError('fetch failed'), 502, 200, 503, 503, 503, 404];
  const fetch = t.mock.method(globalThis, 'fetch', async () => {
    const answer = answers.shift()!;
    if (answer instanceof Error) throw answer;
    return new Response('', {status: answer});
  });
  assert.equal((await get('https://example.com/a')).status, 200);
  await assert.rejects(get('https://example.com/b'), {message: 'https://example.com/b: HTTP 503'});
  await assert.rejects(get('https://example.com/c'), {message: 'https://example.com/c: HTTP 404'});
  assert.equal(fetch.mock.callCount(), 7);
});
