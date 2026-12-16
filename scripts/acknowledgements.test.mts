// The shape of src/data/acknowledgements.json, the owner-curated Acknowledgements list.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';

const entries: unknown = JSON.parse(readFileSync(new URL('../src/data/acknowledgements.json', import.meta.url), 'utf8'));

test('each acknowledgement has a name, https url, note and repositories, with no url twice', () => {
  assert.ok(Array.isArray(entries) && entries.length > 0);
  const urls = new Set<string>();
  for (const entry of entries) {
    assert.ok(typeof entry === 'object' && entry !== null);
    const record = entry as Record<string, unknown>;
    assert.deepEqual(Object.keys(record).sort(), ['name', 'note', 'repositories', 'url']);
    assert.ok(typeof record.name === 'string' && record.name.trim() !== '', `name of ${JSON.stringify(entry)}`);
    assert.ok(typeof record.note === 'string' && record.note.trim() !== '', `note of ${JSON.stringify(entry)}`);
    assert.ok(typeof record.url === 'string', `url of ${JSON.stringify(entry)}`);
    const parsedUrl = new URL(record.url);
    assert.equal(parsedUrl.protocol, 'https:', `url of ${JSON.stringify(entry)}`);
    assert.ok(
      Array.isArray(record.repositories) &&
        record.repositories.length > 0 &&
        record.repositories.every((repo) => typeof repo === 'string' && /^CedarLoom\/[A-Za-z0-9._-]+$/.test(repo)),
      `repositories of ${JSON.stringify(entry)}`,
    );
    assert.equal(new Set(record.repositories).size, record.repositories.length, `duplicate repository in ${JSON.stringify(entry)}`);
    urls.add(parsedUrl.href);
  }
  assert.equal(urls.size, entries.length);
});
