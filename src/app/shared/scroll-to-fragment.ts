/**
 * Landing on a deep link (`/docs/...#some-heading`) in an async-rendered markdown page.
 *
 * Markdown pages render after the router finishes, so the browser's native jump to
 * `#anchor` fires against an empty page and does nothing. Each page's scroll spy then
 * rewrites the hash to whichever heading it sees, erasing the anchor the reader asked for.
 *
 * Call {@link landOnFragment} once content is rendered and BEFORE the scroll spy starts
 * observing. It scrolls the requested heading to just below the fixed header and returns
 * a hold: while `held()` is true the spy must not touch the URL. The hold releases on the
 * reader's first scroll gesture (wheel, touch, key, pointer), after which the spy runs
 * as normal.
 */
export interface FragmentLanding {
  /** The heading id scrolled to, or null when there was no fragment or no such element. */
  readonly id: string | null;
  /** True until the reader scrolls; the scroll spy must not rewrite the hash meanwhile. */
  held(): boolean;
  /** Remove the gesture listeners (call on re-setup and on destroy). */
  dispose(): void;
}

const USER_SCROLL_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;

/**
 * @param fragment the fragment the navigation asked for (without `#`), normally the
 *   router's; falls back to `window.location.hash` when the router has none.
 */
export function landOnFragment(fragment: string | null | undefined): FragmentLanding {
  const id = resolveTarget(fragment);
  if (!id) {
    return { id: null, held: () => false, dispose: () => undefined };
  }

  scrollBelowHeader(document.getElementById(id)!);

  let isHeld = true;
  const release = () => {
    isHeld = false;
    dispose();
  };
  const dispose = () => {
    USER_SCROLL_EVENTS.forEach(type => window.removeEventListener(type, release, true));
  };
  USER_SCROLL_EVENTS.forEach(type =>
    window.addEventListener(type, release, { capture: true, passive: true })
  );

  return { id, held: () => isHeld, dispose };
}

function resolveTarget(fragment: string | null | undefined): string | null {
  const raw = fragment || window.location.hash.slice(1);
  if (!raw) {
    return null;
  }
  let id: string;
  try {
    id = decodeURIComponent(raw);
  } catch {
    id = raw;
  }
  return document.getElementById(id) ? id : null;
}

function scrollBelowHeader(target: Element): void {
  const header = document.querySelector('.fixed-header');
  const headerHeight = header ? header.getBoundingClientRect().height : 0;
  const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 16;
  window.scrollTo({ top: Math.max(top, 0), behavior: 'auto' });
}
