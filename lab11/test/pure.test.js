import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import {
  createCounter, toggleInSet, wrapIndex, tabIndexFromKey, filterByTab,
  stepIndex, captionText, escapeHtml, debounce,
} from '../src/pure.js';

test('createCounter: тус бүр өөрийн төлөвтэй (closure)', () => {
  const a = createCounter(); const b = createCounter(10, 5);
  a.inc(); a.inc(); a.dec();
  assert.equal(a.value(), 1);
  assert.equal(b.inc(), 15);
  assert.equal(a.reset(), 0);
});

test('toggleInSet: immutable', () => {
  const s = new Set(['a']);
  const s2 = toggleInSet(s, 'b');
  const s3 = toggleInSet(s2, 'a');
  assert.deepEqual([...s], ['a']);
  assert.deepEqual([...s2].sort(), ['a', 'b']);
  assert.deepEqual([...s3], ['b']);
  assert.notEqual(s, s2);
});

test('wrapIndex', () => {
  assert.equal(wrapIndex(-1, 4), 3);
  assert.equal(wrapIndex(4, 4), 0);
  assert.equal(wrapIndex(9, 4), 1);
  assert.equal(wrapIndex(-9, 4), 3);
  assert.equal(wrapIndex(3, 0), 0);
});

test('tabIndexFromKey', () => {
  assert.equal(tabIndexFromKey('ArrowRight', 3, 4), 0);
  assert.equal(tabIndexFromKey('ArrowLeft', 0, 4), 3);
  assert.equal(tabIndexFromKey('Home', 2, 4), 0);
  assert.equal(tabIndexFromKey('End', 0, 4), 3);
  assert.equal(tabIndexFromKey('Enter', 0, 4), null);
  assert.equal(tabIndexFromKey('End', 0, 0), null);
});

test('filterByTab', () => {
  const items = [{ category: 'a' }, { category: 'b' }, { category: 'a' }];
  assert.equal(filterByTab(items, 'a').length, 2);
  assert.equal(filterByTab(items, 'zzz').length, 0);
  const all = filterByTab(items, 'all');
  assert.equal(all.length, 3);
  assert.notEqual(all, items); // шинэ массив
});

test('stepIndex, captionText', () => {
  assert.equal(stepIndex(0, -1, 6), 5);
  assert.equal(stepIndex(5, 1, 6), 0);
  assert.equal(captionText({ title: 'Нуур' }, 1, 6), '2 / 6 — Нуур');
});

test('escapeHtml: XSS payload-ыг идэвхгүй болгоно', () => {
  assert.equal(escapeHtml('<img src=x onerror="alert(1)">'),
    '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  assert.equal(escapeHtml(`&'"<>`), '&amp;&#39;&quot;&lt;&gt;');
  assert.equal(escapeHtml(null), '');
  assert.equal(escapeHtml(42), '42');
});

test('debounce: сүүлийн дуудлага л, wait дараа ажиллана', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  const calls = [];
  const d = debounce((x) => calls.push(x), 100);
  d(1); d(2); d(3);
  mock.timers.tick(99);
  assert.deepEqual(calls, []);
  mock.timers.tick(1);
  assert.deepEqual(calls, [3]);
  d(4); d.cancel(); mock.timers.tick(500);
  assert.deepEqual(calls, [3]);
  mock.timers.reset();
});
