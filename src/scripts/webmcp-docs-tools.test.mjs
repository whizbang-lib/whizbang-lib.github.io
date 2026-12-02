// Tests for the WebMCP docs tools (src/app/webmcp/docs-tools.ts). Run: pnpm run test:scripts
// The module is framework-free TypeScript; Node strips its types on import.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDocsTools, findModelContext, registerDocsTools } from '../app/webmcp/docs-tools.ts';

const VERSIONED_INDEX = [
  {
    version: 'v1.0.0',
    metadata: { title: 'Version 1.0.0', status: 'released', description: 'The 1.0 set' },
    docs: [
      {
        slug: 'v1.0.0/operations/operating-mode/modes-and-capabilities',
        title: 'Modes and Capabilities',
        category: 'Operating Mode',
        description: 'Operating modes and the capabilities they govern',
        editUrl: 'https://github.com/whizbang-lib/whizbang-lib.github.io/edit/develop/src/assets/docs/v1.0.0/operations/operating-mode/modes-and-capabilities.md',
      },
      {
        slug: 'v1.0.0/getting-started/install',
        title: 'Install',
        category: 'Getting Started',
        description: 'Add the packages',
        editUrl: 'https://github.com/whizbang-lib/whizbang-lib.github.io/edit/develop/src/assets/docs/v1.0.0/getting-started/install/README.md',
      },
    ],
  },
  {
    version: 'v1.1.0',
    metadata: { title: 'Version 1.1.0', status: 'planned' },
    docs: [
      { slug: 'v1.1.0/getting-started/install', title: 'Install', category: 'Getting Started', description: 'Add the packages (1.1)' },
    ],
  },
  {
    state: 'drafts',
    metadata: { title: 'Drafts', description: 'Unreleased' },
    docs: [{ slug: 'drafts/sagas', title: 'Sagas', category: 'Drafts' }],
  },
];

const SEARCH_INDEX = [
  {
    slug: 'v1.0.0/operations/operating-mode/modes-and-capabilities',
    title: 'Modes and Capabilities',
    category: 'Operating Mode',
    url: '/docs/v1.0.0/operations/operating-mode/modes-and-capabilities',
    chunks: [{ id: 'c0', text: 'An application declares each capability once, at registration.', preview: 'An application declares each capability once' }],
  },
  {
    slug: 'v1.0.0/getting-started/install',
    title: 'Install',
    category: 'Getting Started',
    url: '/docs/v1.0.0/getting-started/install',
    chunks: [{ id: 'c1', text: 'dotnet add package Whizbang.Core', preview: 'dotnet add package' }],
  },
  {
    slug: 'v1.1.0/getting-started/install',
    title: 'Install',
    category: 'Getting Started',
    url: '/docs/v1.1.0/getting-started/install',
    chunks: [{ id: 'c2', text: 'dotnet add package Whizbang.Core capability', preview: 'dotnet add package' }],
  },
];

function makeDeps(overrides = {}) {
  const calls = { fetched: [], navigated: [] };
  const deps = {
    origin: 'https://whizba.ng',
    currentVersion: () => 'v1.0.0',
    loadVersionedIndex: async () => VERSIONED_INDEX,
    loadSearchIndex: async () => SEARCH_INDEX,
    fetchText: async (path) => {
      calls.fetched.push(path);
      return `# markdown of ${path}`;
    },
    navigate: async (url) => {
      calls.navigated.push(url);
      return true;
    },
    ...overrides,
  };
  return { deps, calls };
}

function tool(deps, name) {
  const found = createDocsTools(deps).find((t) => t.name === name);
  assert.ok(found, `tool ${name} is registered`);
  return found;
}

function payload(result) {
  assert.equal(result.content[0].type, 'text');
  return JSON.parse(result.content[0].text);
}

test('the site exposes exactly these tools, and only navigate is not read-only', () => {
  const { deps } = makeDeps();
  const tools = createDocsTools(deps);
  assert.deepEqual(tools.map((t) => t.name).sort(), ['get_page', 'list_pages', 'list_versions', 'navigate', 'search_docs']);
  for (const t of tools) {
    assert.equal(typeof t.description, 'string');
    assert.ok(t.description.length > 20, `${t.name} has a real description`);
    assert.equal(t.inputSchema.type, 'object');
    assert.equal(t.annotations.readOnlyHint, t.name !== 'navigate', `${t.name} readOnlyHint`);
  }
});

test('search_docs ranks matches within the current version only', async () => {
  const { deps } = makeDeps();
  const out = payload(await tool(deps, 'search_docs').execute({ query: 'capability' }));
  assert.deepEqual(out.results.map((r) => r.url), ['/docs/v1.0.0/operations/operating-mode/modes-and-capabilities']);
  assert.equal(out.version, 'v1.0.0');
  assert.equal(out.results[0].title, 'Modes and Capabilities');
  assert.ok(out.results[0].snippet.includes('capability'));
});

test('search_docs honors an explicit version, and "all" searches every version', async () => {
  const { deps } = makeDeps();
  const search = tool(deps, 'search_docs');
  const v11 = payload(await search.execute({ query: 'package', version: 'v1.1.0' }));
  assert.deepEqual(v11.results.map((r) => r.url), ['/docs/v1.1.0/getting-started/install']);
  const all = payload(await search.execute({ query: 'package', version: 'all' }));
  assert.equal(all.results.length, 2);
});

test('search_docs caps results at the limit and rejects an empty query', async () => {
  const { deps } = makeDeps();
  const search = tool(deps, 'search_docs');
  const one = payload(await search.execute({ query: 'package', version: 'all', limit: 1 }));
  assert.equal(one.results.length, 1);
  const empty = await search.execute({ query: '   ' });
  assert.equal(empty.isError, true);
});

test('list_versions reports versions, states, page counts and the current version', async () => {
  const { deps } = makeDeps();
  const out = payload(await tool(deps, 'list_versions').execute({}));
  assert.equal(out.current, 'v1.0.0');
  assert.deepEqual(out.versions.map((v) => [v.version, v.status, v.pageCount]), [['v1.0.0', 'released', 2], ['v1.1.0', 'planned', 1]]);
  assert.deepEqual(out.states.map((s) => [s.state, s.pageCount]), [['drafts', 1]]);
});

test('list_pages lists one version, optionally narrowed to a category', async () => {
  const { deps } = makeDeps();
  const list = tool(deps, 'list_pages');
  const all = payload(await list.execute({}));
  assert.deepEqual(all.pages.map((p) => p.url), [
    '/docs/v1.0.0/operations/operating-mode/modes-and-capabilities',
    '/docs/v1.0.0/getting-started/install',
  ]);
  const narrowed = payload(await list.execute({ category: 'getting started' }));
  assert.deepEqual(narrowed.pages.map((p) => p.title), ['Install']);
  const drafts = payload(await list.execute({ version: 'drafts' }));
  assert.deepEqual(drafts.pages.map((p) => p.url), ['/docs/drafts/sagas']);
});

test('get_page accepts a site path, a full same-origin URL or a bare slug, and reads the markdown source', async () => {
  const { deps, calls } = makeDeps();
  const get = tool(deps, 'get_page');
  for (const path of [
    '/docs/v1.0.0/operations/operating-mode/modes-and-capabilities#declaring-capabilities',
    'https://whizba.ng/docs/v1.0.0/operations/operating-mode/modes-and-capabilities?x=1',
    'v1.0.0/operations/operating-mode/modes-and-capabilities/',
    'operations/operating-mode/modes-and-capabilities',
  ]) {
    const out = payload(await get.execute({ path }));
    assert.equal(out.title, 'Modes and Capabilities', path);
    assert.equal(out.url, '/docs/v1.0.0/operations/operating-mode/modes-and-capabilities');
    assert.equal(out.markdown, '# markdown of assets/docs/v1.0.0/operations/operating-mode/modes-and-capabilities.md');
  }
  assert.equal(calls.fetched.length, 4);
});

test('get_page follows the source file the index names (folder README pages)', async () => {
  const { deps, calls } = makeDeps();
  await tool(deps, 'get_page').execute({ path: '/docs/v1.0.0/getting-started/install' });
  assert.deepEqual(calls.fetched, ['assets/docs/v1.0.0/getting-started/install/README.md']);
});

test('get_page reports an unknown page as an error without fetching anything', async () => {
  const { deps, calls } = makeDeps();
  const result = await tool(deps, 'get_page').execute({ path: '/docs/v1.0.0/nope' });
  assert.equal(result.isError, true);
  assert.match(result.content[0].text, /No documentation page/);
  assert.equal(calls.fetched.length, 0);
});

test('navigate goes to a site path with its anchor', async () => {
  const { deps, calls } = makeDeps();
  const out = payload(await tool(deps, 'navigate').execute({ path: 'https://whizba.ng/docs/v1.0.0/x#y' }));
  assert.deepEqual(calls.navigated, ['/docs/v1.0.0/x#y']);
  assert.equal(out.navigatedTo, '/docs/v1.0.0/x#y');
});

test('navigate refuses anything that would leave the site', async () => {
  const { deps, calls } = makeDeps();
  const nav = tool(deps, 'navigate');
  for (const path of ['https://evil.example/docs', '//evil.example/x', 'javascript:alert(1)', 'mailto:a@b.c']) {
    const result = await nav.execute({ path });
    assert.equal(result.isError, true, path);
  }
  assert.deepEqual(calls.navigated, []);
});

test('a failing dependency becomes a tool error naming what failed, not a thrown exception', async () => {
  const { deps } = makeDeps({ loadSearchIndex: async () => { throw new Error('HTTP 404'); } });
  const result = await tool(deps, 'search_docs').execute({ query: 'capability' });
  assert.equal(result.isError, true);
  assert.match(result.content[0].text, /search_docs failed: HTTP 404/);
});

test('findModelContext prefers document.modelContext, falls back to navigator, and is null when absent', () => {
  const docCtx = { registerTool() {} };
  const navCtx = { registerTool() {} };
  assert.equal(findModelContext({ modelContext: docCtx }, { modelContext: navCtx }), docCtx);
  assert.equal(findModelContext({}, { modelContext: navCtx }), navCtx);
  assert.equal(findModelContext({}, {}), null);
  assert.equal(findModelContext({ modelContext: {} }, {}), null);
});

test('registerDocsTools registers every tool with the abort signal and survives a rejected registration', async () => {
  const { deps } = makeDeps();
  const tools = createDocsTools(deps);
  const registered = [];
  const ctx = {
    registerTool(t, options) {
      registered.push([t.name, options.signal]);
      if (t.name === 'navigate') {
        return Promise.reject(new Error('NotAllowedError'));
      }
      return Promise.resolve();
    },
  };
  const signal = new AbortController().signal;
  const warnings = [];
  const count = await registerDocsTools(ctx, tools, signal, { warn: (...a) => warnings.push(a.join(' ')) });
  assert.equal(registered.length, 5);
  assert.ok(registered.every(([, s]) => s === signal));
  assert.equal(count, 4);
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /navigate.*NotAllowedError/);
});

test('search_docs ranks a page titled for the query above a long page that only repeats its words', async () => {
  const longChunks = Array.from({ length: 30 }, (_, i) => ({
    id: `l${i}`,
    text: 'the mode the mode the mode operating operating capabilities capabilities mode',
  }));
  const index = [
    { slug: 'v1.0.0/ops/long', title: 'System Commands', category: 'Operating Mode', url: '/docs/v1.0.0/ops/long', chunks: longChunks },
    {
      slug: 'v1.0.0/ops/modes-and-capabilities',
      title: 'Modes and Capabilities',
      category: 'Operating Mode',
      url: '/docs/v1.0.0/ops/modes-and-capabilities',
      chunks: [{ id: 'm0', text: 'An operating mode is a name for a set of capability outcomes.' }],
    },
    { slug: 'v1.0.0/other', title: 'Capabilities of the router', category: 'Routing', url: '/docs/v1.0.0/other', chunks: [{ id: 'o', text: 'router' }] },
  ];
  const { deps } = makeDeps({ loadSearchIndex: async () => index });
  const out = payload(await tool(deps, 'search_docs').execute({ query: 'operating mode capabilities' }));
  assert.equal(out.results[0].url, '/docs/v1.0.0/ops/modes-and-capabilities');
  assert.equal(out.results.at(-1).url, '/docs/v1.0.0/other', 'a page matching one of three words ranks last');
});
