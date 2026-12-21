import assert from 'node:assert/strict';
import {test} from 'node:test';
import {newReleases, readmeLinks, withNote} from './sources.mts';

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

test('newReleases lists each repository whose newest release is not the one shown', () => {
  assert.deepEqual(
    newReleases(
      {'CedarLoom/orca-cswap': 'v0.7.0', 'CedarLoom/orca-ponytail': 'v0.3.5'},
      {'CedarLoom/orca-cswap': 'v0.7.0', 'CedarLoom/orca-ponytail': 'v0.4.0'},
    ),
    ['CedarLoom/orca-ponytail v0.3.5 -> v0.4.0'],
  );
  assert.deepEqual(newReleases({'CedarLoom/orca-cswap': 'v0.7.0'}, {'CedarLoom/orca-cswap': 'v0.7.0'}), []);
});
