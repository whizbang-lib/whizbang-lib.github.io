/**
 * Which sidebar page is "the page you are on". Framework-free so it can be tested with `node --test`.
 *
 * The router URL carries the anchor and query (`/docs/v1.0.0/x#heading`, and the scroll spy keeps rewriting the
 * anchor), so matching on the raw URL missed every deep link and left the menu collapsed. Matching is on the path only.
 */

/** The router URL's path: no query, no anchor, no trailing slash, percent-decoded. */
export function routePath(url: string): string {
  let path = url.split(/[?#]/, 1)[0] ?? '';
  try {
    path = decodeURI(path);
  } catch {
    // A malformed escape: compare the raw path rather than fail.
  }
  path = path.replace(/\/+$/, '');
  return path === '' ? '/' : path;
}

/**
 * Whether the docs page with this slug is the open page. Exact match only: a folder's overview page
 * (`operations/operating-mode`) is not "open" while a page inside the folder is.
 */
export function isActiveDocsPage(currentPath: string, slug: string): boolean {
  return currentPath === `/docs/${slug.replace(/^\/+|\/+$/g, '')}`;
}

/** The parts of an element `revealInScroller` reads: a viewport rect, and for the scroller its scroll offset. */
interface Boxed {
  getBoundingClientRect(): { top: number; bottom: number; height: number };
}

/**
 * Scrolls the sidebar (only the sidebar, never the page) so the open page's item is visible, centered when it was out
 * of view. Leaves the sidebar alone when the item is already visible or the sidebar is hidden. Returns whether it scrolled.
 */
export function revealInScroller(scroller: Boxed & { scrollTop: number }, item: Boxed): boolean {
  const box = scroller.getBoundingClientRect();
  if (box.height <= 0) {
    return false;
  }
  const at = item.getBoundingClientRect();
  if (at.top >= box.top && at.bottom <= box.bottom) {
    return false;
  }
  scroller.scrollTop += at.top - box.top - (box.height - at.height) / 2;
  return true;
}
