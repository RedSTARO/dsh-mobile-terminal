import test from 'node:test';
import assert from 'node:assert/strict';
import { getEventListeners } from 'node:events';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const pkg = JSON.parse(read('package.json'));
const source = read(pkg.exports['./client']);

// DSH loads one browser script. Capture its private adapter only in this test VM;
// no test exports in production, no React rendering or real terminal required.
function load(globals = {}) {
  let client, adapter;
  const capture = 'capture({keys, letters, directions, copy, sidebarMode, dockSidebar, watchTerminalFocus, activateShortcut, watchViewport});';
  runInNewContext(source.replace(/(?=return\s*\{\s*inject:)/, capture), {
    window: { __ModuleLoader__: { load(entry) { client = entry; } }, visualViewport: globals.viewport },
    capture(value) { adapter = value; }, queueMicrotask, ...globals,
  });
  assert.equal(client.id, pkg.name);
  const plugin = client.factory(name => { assert.equal(name, 'react'); return {}; });
  assert.ok(adapter);
  return { plugin, ...adapter };
}

function terminalInput(marker = '.xterm-helper-textarea') {
  return {
    isConnected: true, getClientRects: () => [{}],
    matches: selector => selector === `[data-sidebar-terminal] .xterm textarea${marker}`,
  };
}

test('pinned portrait coexists with native drawers and fullscreen panels', () => {
  const { sidebarMode: mode } = load();
  assert.equal(mode(true, true, false), 'dock');
  assert.equal(mode(true, false, false), 'native');
  assert.equal(mode(false, true, false), 'expand');
  assert.equal(mode(false, false, false), 'native');
  assert.equal(mode(false, true, true), 'native');
});

test('unpin restores borrowed attributes without overwriting a newer host layout', () => {
  function attributes(values, child) {
    return {
      querySelector: () => child, hasAttribute: key => Object.hasOwn(values, key),
      getAttribute: key => values[key] ?? null, setAttribute: (key, value) => { values[key] = value; },
      removeAttribute: key => { delete values[key]; },
    };
  }
  const nav = attributes({ 'data-shortcut-modal': 'sidebar', role: 'dialog' });
  const column = attributes({ inert: '' }, nav);
  const frame = attributes({ 'data-sidebar-drawer': '', 'data-sidebar-collapsed': '' }, column);
  const { dockSidebar } = load();
  const restore = dockSidebar(frame);
  assert.equal(nav.getAttribute('role'), 'navigation');
  assert.equal(column.hasAttribute('inert'), false);
  restore();
  assert.equal(frame.hasAttribute('data-dma-pinned'), false);
  assert.equal(nav.getAttribute('role'), 'dialog');
  assert.equal(column.getAttribute('inert'), '');
  const opened = dockSidebar(frame);
  frame.removeAttribute('data-sidebar-collapsed');
  nav.setAttribute('role', 'region');
  opened();
  assert.equal(nav.getAttribute('role'), 'region');
  assert.equal(column.hasAttribute('inert'), false);
});

test('arrow and editing keys use browser key codes', () => {
  const { keys } = load();
  assert.deepEqual(Object.fromEntries(keys), {
    ArrowLeft: 37, ArrowUp: 38, ArrowDown: 40, ArrowRight: 39,
    Escape: 27, Tab: 9, Home: 36, End: 35, PageUp: 33, PageDown: 34, Delete: 46, Enter: 13,
  });
});

test('each directional shortcut has a matching SVG rotation and translated accessible name', () => {
  const { keys, directions, copy } = load();
  const arrows = keys.map(([key]) => key).filter(key => key.startsWith('Arrow'));
  assert.deepEqual({ ...directions }, { ArrowLeft: 180, ArrowUp: -90, ArrowDown: 90, ArrowRight: 0 });
  for (const locale of ['zh', 'en']) {
    const labels = arrows.map(key => copy[locale][key]);
    assert.ok(labels.every(label => label?.trim()));
    assert.equal(new Set(labels).size, 4);
  }
});

test('Ctrl+C comes first and every letter is available exactly once', () => {
  const { letters } = load();
  assert.equal(letters[0][0], 'c');
  assert.equal(letters.length, 26);
  assert.equal(letters.map(([key]) => key).sort().join(''), 'abcdefghijklmnopqrstuvwxyz');
  for (const [key, code, label] of letters) {
    assert.equal(label, key.toUpperCase());
    assert.equal(code, label.charCodeAt(0));
  }
});

test('shortcuts send paired synthetic events only to the original visible terminal', () => {
  const input = terminalInput();
  const document = { activeElement: input };
  const sent = [];
  input.dispatchEvent = event => sent.push([event.type, event.key, event.code, event.keyCode, event.ctrlKey]);
  const { activateShortcut, keys, letters } = load({ document, KeyboardEvent: class {
    constructor(type, init) { return { type, ...init }; }
  } });
  assert.ok(activateShortcut(input, null, null, false));
  assert.ok(activateShortcut(input, null, letters[0], true));
  assert.deepEqual(sent, [['keydown', 'c', 'KeyC', 67, true], ['keyup', 'c', 'KeyC', 67, true]]);
  document.activeElement = terminalInput();
  assert.equal(activateShortcut(input, null, keys[0], false), false);
  document.activeElement = input;
  input.getClientRects = () => [];
  assert.equal(activateShortcut(input, null, keys[0], false), false);
  assert.equal(sent.length, 2);
});

test('touch browsers that ignore KeyboardEventInit.keyCode still send arrows and Ctrl+C', () => {
  const input = terminalInput();
  const sent = [];
  input.dispatchEvent = e => sent.push([e.type, e.keyCode, e.code, e.ctrlKey]);
  const { activateShortcut, keys, letters } = load({ document: { activeElement: input }, KeyboardEvent: class {
    constructor(type, { key, code, ctrlKey }) { Object.assign(this, { type, key, code, ctrlKey }); }
    get keyCode() { return 0; }
  } });
  assert.ok(activateShortcut(input, null, keys[0], false));
  assert.ok(activateShortcut(input, null, letters[0], true));
  assert.deepEqual(sent, [
    ['keydown', 37, 'ArrowLeft', false], ['keyup', 37, 'ArrowLeft', false],
    ['keydown', 67, 'KeyC', true], ['keyup', 67, 'KeyC', true],
  ]);
});

test('arming Ctrl from the shortcut bar keeps keyboard focus until a letter is chosen', () => {
  const input = terminalInput('[data-terminal-input]');
  const ctrl = {}, letter = {};
  const bar = { contains: target => target === ctrl || target === letter };
  const document = { activeElement: ctrl };
  const events = [];
  input.focus = () => { document.activeElement = input; };
  input.dispatchEvent = event => events.push([event.type, event.key, event.ctrlKey]);
  const { activateShortcut, letters } = load({ document, KeyboardEvent: class {
    constructor(type, init) { return { type, ...init }; }
  } });
  assert.ok(activateShortcut(input, bar, null, false));
  assert.equal(document.activeElement, ctrl);
  assert.deepEqual(events, []);
  document.activeElement = letter;
  assert.ok(activateShortcut(input, bar, letters[0], true));
  assert.equal(document.activeElement, input);
  assert.deepEqual(events, [['keydown', 'c', true], ['keyup', 'c', true]]);
  document.activeElement = ctrl;
  input.isConnected = false;
  assert.equal(activateShortcut(input, bar, null, false), false);
  assert.equal(document.activeElement, ctrl);
});

test('focus tracking recognizes the DSH input marker, ignores other editors and cancels deferred blur on unmount', async () => {
  const document = new EventTarget();
  const input = terminalInput('[data-terminal-input]');
  document.activeElement = input;
  const changes = [];
  const stop = load({ document }).watchTerminalFocus({ current: null }, value => changes.push(value));
  document.activeElement = { isConnected: true, matches: () => false };
  document.dispatchEvent(new Event('focusin'));
  document.dispatchEvent(new Event('focusout'));
  stop();
  await Promise.resolve();
  assert.deepEqual(changes, [input, null]);
  for (const type of ['focusin', 'focusout']) assert.equal(getEventListeners(document, type).length, 0);
});

test('viewport resize and scroll subscriptions belong to one active input', () => {
  const viewport = Object.assign(new EventTarget(), { scale: 1, offsetTop: 0, height: 500 });
  const node = { style: {}, getBoundingClientRect: () => ({ bottom: 600 }) };
  const input = { ...terminalInput(), closest: () => null };
  let disconnected = false;
  const { watchViewport } = load({ viewport, ResizeObserver: class {
    observe(target) { assert.equal(target, input); }
    disconnect() { disconnected = true; }
  } });
  const stop = watchViewport(input, node, assert.fail);
  assert.equal(node.style.marginBottom, '100px');
  viewport.scale = 2;
  viewport.dispatchEvent(new Event('resize'));
  assert.equal(node.style.marginBottom, '');
  stop();
  assert.ok(disconnected);
  for (const type of ['resize', 'scroll']) assert.equal(getEventListeners(viewport, type).length, 0);
});

test('coarse pointers and touchscreen hybrids own both slots only while supported', () => {
  const slots = new Set();
  const navigator = { maxTouchPoints: 0 };
  const media = Object.assign(new EventTarget(), { matches: false });
  let dispose;
  const ctx = {
    effect(run) {
      const result = run();
      if (typeof result === 'function') return dispose = result;
      const stops = [...result];
      return () => stops.reverse().forEach(stop => stop());
    },
    locale: { register: () => () => {} },
    slots: {
      inject(name, run) { return run(); },
      register({ name }) { assert.ok(!slots.has(name)); slots.add(name); return () => slots.delete(name); },
    },
  };
  load({ navigator, matchMedia: query => {
    assert.equal(query, '(any-pointer: coarse)');
    return media;
  } }).plugin.apply(ctx);
  assert.equal(slots.size, 0);
  for (const [coarse, touches] of [[true, 0], [false, 4], [false, 0], [false, 4]]) {
    media.matches = coarse;
    navigator.maxTouchPoints = touches;
    media.dispatchEvent(new Event('change'));
    assert.deepEqual([...slots], coarse || touches ? ['sidebar.footer.action', 'shell.bottom'] : []);
  }
  dispose();
  assert.equal(getEventListeners(media, 'change').length, 0);
  media.dispatchEvent(new Event('change'));
  assert.equal(slots.size, 0);
});

test('bundle identifiers and display resources match', () => {
  assert.deepEqual([...load().plugin.inject], ['slots', 'locale', 'layout', 'uiResponsive']);
  assert.deepEqual(pkg.dsh.client.inject, ['@deepseek-ai/dsh-client-ui-layout', '@deepseek-ai/dsh-client-ui-responsive']);
  assert.ok(read(pkg.dsh.bundle.patch).includes(`name: '${pkg.name}'`));
  assert.match(read(pkg.exports['./icon']), /<svg\b/);
  for (const language of ['zh', 'en']) {
    const { meta } = JSON.parse(read(`locale/${language}.json`));
    assert.ok(meta.title && meta.description);
  }
});
