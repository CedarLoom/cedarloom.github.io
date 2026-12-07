import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readmeLinks} from './sources.mts';

test('readmeLinks points relative links at the release tag and keeps the rest', () => {
  const tree = {
    type: 'root',
    children: [
      {type: 'link', url: 'AGENTS.md'},
      {type: 'link', url: './docs/setup.md#install'},
      {type: 'definition', url: '/LICENSE'},
      {type: 'paragraph', children: [{type: 'image', url: 'docs/images/panel.png'}]},
      {type: 'link', url: '#install'},
      {type: 'link', url: 'https://cli.github.com/'},
      {type: 'link', url: 'mailto:security@example.com'},
    ],
  };
  readmeLinks({bases: {'orca-cswap.md': {repo: 'CedarLoom/orca-cswap', tag: 'v0.2.1'}}})(tree, {path: '/site/generated/readmes/orca-cswap.md'});
  assert.deepEqual(JSON.parse(JSON.stringify(tree)).children.map((n: {url?: string; children?: {url: string}[]}) => n.url ?? n.children?.[0].url), [
    'https://github.com/CedarLoom/orca-cswap/blob/v0.2.1/AGENTS.md',
    'https://github.com/CedarLoom/orca-cswap/blob/v0.2.1/docs/setup.md#install',
    'https://github.com/CedarLoom/orca-cswap/blob/v0.2.1/LICENSE',
    'https://raw.githubusercontent.com/CedarLoom/orca-cswap/v0.2.1/docs/images/panel.png',
    '#install',
    'https://cli.github.com/',
    'mailto:security@example.com',
  ]);
});
