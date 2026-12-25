// domutils 4 dropped isTag, which the packages below call; vendor/domutils (package.json) adds it back. The build need not
// catch its loss: the blog is off, and webpack's HTML error page shows only on a failure. Goes with the override.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {test} from 'node:test';

// the require function of the last package in a chain of dependencies, resolved the way each package resolves it
const from = (...chain: string[]) =>
  chain.reduce((parent, name) => createRequire(parent.resolve(name)), createRequire(import.meta.url));

test('cheerio selects', () => {
  const $ = from('@docusaurus/preset-classic', '@docusaurus/plugin-content-blog')('cheerio').load(
    '<div><p class="a">one</p><p>two</p></div>',
  );
  assert.equal($('p').text(), 'onetwo');
  // cheerio-select runs these itself
  assert.equal($('p:first').text(), 'one');
  assert.equal($('div:has(.a) > p:not(.a)').text(), 'two');
});

test('pretty-error renders an error with its stack', () => {
  // by its package.json: the package has no main module
  const PrettyError = from('@docusaurus/core/package.json', 'html-webpack-plugin')('pretty-error');
  const text = new PrettyError().render(new Error('boom'));
  assert.match(text, /boom/);
  assert.match(text, /domutils\.test\.mts/);
});
