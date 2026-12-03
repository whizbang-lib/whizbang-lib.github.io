// Tests for the sidebar's "which page am I on" rules (src/app/shared/nav-active.ts). Run: pnpm run test:scripts
// The module is framework-free TypeScript; Node strips its types on import.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { routePath, isActiveDocsPage, revealInScroller } from '../app/shared/nav-active.ts';

const PAGE = 'v1.0.0/operations/startup/rolling-upgrades';

test('a deep link with an anchor still matches its page', () => {
  assert.equal(isActiveDocsPage(routePath(`/docs/${PAGE}#assess`), PAGE), true);
});

test('a query string does not stop the match', () => {
  assert.equal(isActiveDocsPage(routePath(`/docs/${PAGE}?q=1#assess`), PAGE), true);
});

test('a trailing slash still matches', () => {
  assert.equal(isActiveDocsPage(routePath(`/docs/${PAGE}/`), PAGE), true);
});

test('a folder overview page is not active while a page inside the folder is open', () => {
  const overview = 'v1.0.0/operations/operating-mode';
  const child = '/docs/v1.0.0/operations/operating-mode/modes-and-capabilities#declaring-capabilities';
  assert.equal(isActiveDocsPage(routePath(child), overview), false);
  assert.equal(isActiveDocsPage(routePath(child), 'v1.0.0/operations/operating-mode/modes-and-capabilities'), true);
});

test('a page whose slug is a prefix of another page is not active', () => {
  assert.equal(isActiveDocsPage(routePath('/docs/v1.0.0/data/lenses-advanced'), 'v1.0.0/data/lenses'), false);
});

test('a percent-encoded path matches its slug', () => {
  assert.equal(isActiveDocsPage(routePath('/docs/v1.0.0/a%20b#x'), 'v1.0.0/a b'), true);
});

test('routePath keeps the root path', () => {
  assert.equal(routePath('/#top'), '/');
  assert.equal(routePath(''), '/');
});

// A sidebar stand-in: a scroller and an item, each with a viewport rect that moves with scrollTop.
function sidebar(itemTop, { height = 500, scrollTop = 0 } = {}) {
  const scroller = {
    scrollTop,
    getBoundingClientRect: () => ({ top: 100, bottom: 100 + height, height }),
  };
  const item = {
    getBoundingClientRect: () => {
      const top = 100 + itemTop - scroller.scrollTop;
      return { top, bottom: top + 30, height: 30 };
    },
  };
  return { scroller, item };
}

test('an open page below the bottom of the sidebar is scrolled to the middle', () => {
  const { scroller, item } = sidebar(1200);
  assert.equal(revealInScroller(scroller, item), true);
  const r = item.getBoundingClientRect();
  assert.equal(r.top - 100 + r.height / 2, 250, 'item centered in the 500px sidebar');
});

test('an open page above the top of the sidebar is scrolled back into view', () => {
  const { scroller, item } = sidebar(100, { scrollTop: 600 });
  assert.equal(revealInScroller(scroller, item), true);
  const r = item.getBoundingClientRect();
  assert.ok(r.top >= 100 && r.bottom <= 600, `item visible, at ${r.top}`);
});

test('an open page already in view is left alone', () => {
  const { scroller, item } = sidebar(200, { scrollTop: 0 });
  assert.equal(revealInScroller(scroller, item), false);
  assert.equal(scroller.scrollTop, 0);
});

test('a hidden sidebar (zero height) is left alone', () => {
  const { scroller, item } = sidebar(1200, { height: 0 });
  assert.equal(revealInScroller(scroller, item), false);
  assert.equal(scroller.scrollTop, 0);
});
