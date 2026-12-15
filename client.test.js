import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// The client loader accepts a single script. Evaluate only pure data and logic.
const source = readFileSync(new URL('./client.js', import.meta.url), 'utf8');
const tables = source.slice(source.indexOf('const keys ='), source.indexOf('const copy ='));
const { keys, letters } = structuredClone(runInNewContext(`${tables}\n({keys, letters})`));

test('pinned portrait coexists with native drawers and fullscreen panels', () => {
  const mode = runInNewContext(`(${source.slice(source.indexOf('function sidebarMode'), source.indexOf('function Pin('))})`);
  assert.equal(mode(true, true, false), 'dock');
  assert.equal(mode(true, false, false), 'native');
  assert.equal(mode(false, true, false), 'expand');
  assert.equal(mode(false, false, false), 'native');
  assert.equal(mode(false, true, true), 'native');
});

test('arrow and editing keys use browser key codes', () => {
  assert.deepEqual(Object.fromEntries(keys), {
    ArrowLeft: 37, ArrowUp: 38, ArrowDown: 40, ArrowRight: 39,
    Escape: 27, Tab: 9, Home: 36, End: 35, PageUp: 33, PageDown: 34, Delete: 46, Enter: 13,
  });
});

test('Ctrl+C comes first and every letter is available exactly once', () => {
  assert.equal(letters[0][0], 'c');
  assert.equal(letters.length, 26);
  assert.equal(letters.map(([key]) => key).sort().join(''), 'abcdefghijklmnopqrstuvwxyz');
  for (const [key, code, label] of letters) {
    assert.equal(label, key.toUpperCase());
    assert.equal(code, label.charCodeAt(0));
  }
});

test('bundle identifiers and display resources match', () => {
  const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
  const pkg = JSON.parse(read('package.json'));
  assert.ok(source.includes(`id: '${pkg.name}'`));
  assert.ok(read(pkg.dsh.bundle.patch).includes(`name: '${pkg.name}'`));
  for (const language of ['zh', 'en']) {
    const { meta } = JSON.parse(read(`locale/${language}.json`));
    assert.ok(meta.title && meta.description);
  }
});
