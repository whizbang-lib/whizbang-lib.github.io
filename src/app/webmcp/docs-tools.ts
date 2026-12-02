/**
 * WebMCP tools for the documentation site.
 *
 * WebMCP lets a page register tools that an AI agent running in the browser can call
 * (`document.modelContext.registerTool`, https://github.com/webmachinelearning/webmcp).
 * This module defines the site's tools and stays framework-free so it can be tested
 * under plain Node (src/scripts/webmcp-docs-tools.test.mjs). The Angular side
 * (webmcp.service.ts) only supplies the dependencies and registers the tools.
 *
 * Every tool except `navigate` only reads. Results use the MCP content shape:
 * `{ content: [{ type: 'text', text }] }`, with `isError: true` on failure.
 *
 * Keep this file to erasable TypeScript (no enums, namespaces or parameter
 * properties): Node strips the types when the tests import it.
 */

export interface VersionedIndexDoc {
  slug: string;
  title: string;
  category?: string;
  description?: string;
  editUrl?: string;
}

export interface VersionedIndexEntry {
  version?: string;
  state?: string;
  metadata?: { title?: string; status?: string; description?: string };
  docs: VersionedIndexDoc[];
}

export interface SearchIndexDoc {
  slug: string;
  title: string;
  category?: string;
  url: string;
  chunks: { id: string; text: string; preview?: string }[];
}

export interface DocsToolDeps {
  /** The site origin, e.g. https://whizba.ng; tools never resolve paths off it. */
  origin: string;
  /** The version the reader has selected, e.g. v1.0.0. */
  currentVersion(): string;
  loadVersionedIndex(): Promise<VersionedIndexEntry[]>;
  loadSearchIndex(): Promise<SearchIndexDoc[]>;
  /** Fetch a site-relative asset as text, e.g. assets/docs/v1.0.0/x.md. */
  fetchText(path: string): Promise<string>;
  /** Route the app to a site path (with optional #anchor). */
  navigate(url: string): Promise<boolean>;
}

export interface ToolResult {
  content: { type: 'text'; text: string }[];
  isError?: boolean;
}

export interface DocsTool {
  name: string;
  title: string;
  description: string;
  inputSchema: { type: 'object'; properties: Record<string, unknown>; required?: string[] };
  annotations: { readOnlyHint: boolean };
  execute(input: Record<string, unknown>): Promise<ToolResult>;
}

/** The part of the WebMCP ModelContext this site uses. */
export interface ModelContextLike {
  registerTool(tool: DocsTool, options: { signal: AbortSignal }): unknown;
}

class ToolInputError extends Error {}

const DEFAULT_SEARCH_LIMIT = 8;
const MAX_SEARCH_LIMIT = 20;
const SNIPPET_RADIUS = 120;

export function createDocsTools(deps: DocsToolDeps): DocsTool[] {
  return [
    defineTool({
      name: 'search_docs',
      title: 'Search the Whizbang docs',
      description:
        'Full-text search of the Whizbang documentation. Returns the best-matching pages with their URL, ' +
        'category and a snippet. Searches the version the reader has selected unless `version` is given; ' +
        'pass "all" to search every version and draft state.',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Words to search for, e.g. "operating mode capabilities".' },
          version: { type: 'string', description: 'A version (v1.0.0), a state (drafts, proposals), or "all".' },
          limit: { type: 'integer', minimum: 1, maximum: MAX_SEARCH_LIMIT, description: `Results to return (default ${DEFAULT_SEARCH_LIMIT}).` },
        },
        required: ['query'],
      },
      readOnly: true,
      run: async (input) => {
        const query = requireString(input, 'query');
        const version = optionalString(input, 'version') ?? deps.currentVersion();
        const limit = clampLimit(input['limit']);
        const terms = searchTerms(query);
        if (terms.length === 0) {
          throw new ToolInputError('query has no searchable words');
        }

        const index = await deps.loadSearchIndex();
        const scoped = version === 'all' ? index : index.filter((doc) => doc.slug.startsWith(`${version}/`));
        const results = scoped
          .map((doc) => scoreDoc(doc, terms))
          .filter((hit): hit is ScoredDoc => hit !== null)
          .sort((a, b) => b.score - a.score)
          .slice(0, limit)
          .map(({ doc, score, snippet }) => ({ title: doc.title, url: doc.url, category: doc.category ?? '', snippet, score }));
        return { query, version, results };
      },
    }),

    defineTool({
      name: 'list_versions',
      title: 'List documentation versions',
      description:
        'Lists the documentation versions (released, in development, planned) and the unreleased states ' +
        '(drafts, proposals, backlog), with each one\'s page count and the version the reader has selected.',
      inputSchema: { type: 'object', properties: {} },
      readOnly: true,
      run: async () => {
        const index = await deps.loadVersionedIndex();
        return {
          current: deps.currentVersion(),
          versions: index
            .filter((entry) => entry.version)
            .map((entry) => ({
              version: entry.version,
              title: entry.metadata?.title ?? entry.version,
              status: entry.metadata?.status ?? '',
              description: entry.metadata?.description ?? '',
              pageCount: entry.docs.length,
            })),
          states: index
            .filter((entry) => entry.state)
            .map((entry) => ({
              state: entry.state,
              title: entry.metadata?.title ?? entry.state,
              description: entry.metadata?.description ?? '',
              pageCount: entry.docs.length,
            })),
        };
      },
    }),

    defineTool({
      name: 'list_pages',
      title: 'List documentation pages',
      description:
        'Lists every page in one documentation version or state (default: the version the reader has ' +
        'selected), with title, URL, category and description. Optionally narrowed to one category.',
      inputSchema: {
        type: 'object',
        properties: {
          version: { type: 'string', description: 'A version (v1.0.0) or a state (drafts, proposals).' },
          category: { type: 'string', description: 'Only pages in this category (case-insensitive).' },
        },
      },
      readOnly: true,
      run: async (input) => {
        const version = optionalString(input, 'version') ?? deps.currentVersion();
        const category = optionalString(input, 'category')?.toLowerCase();
        const index = await deps.loadVersionedIndex();
        const entry = index.find((e) => e.version === version || e.state === version);
        if (!entry) {
          throw new ToolInputError(`No documentation version or state named "${version}". Call list_versions.`);
        }
        const pages = entry.docs
          .filter((doc) => !category || (doc.category ?? '').toLowerCase() === category)
          .map((doc) => ({ title: doc.title, url: docUrl(doc.slug), category: doc.category ?? '', description: doc.description ?? '' }));
        return { version, pages };
      },
    }),

    defineTool({
      name: 'get_page',
      title: 'Read a documentation page',
      description:
        'Returns the full markdown source of one documentation page. Accepts a site path ' +
        '(/docs/v1.0.0/...), a full URL on this site, or a page slug; an #anchor is ignored.',
      inputSchema: {
        type: 'object',
        properties: { path: { type: 'string', description: 'e.g. /docs/v1.0.0/operations/operating-mode/modes-and-capabilities' } },
        required: ['path'],
      },
      readOnly: true,
      run: async (input) => {
        const url = sameOriginUrl(requireString(input, 'path'), deps.origin);
        const slug = trimSlashes(url.pathname).replace(/^docs\//, '');
        const index = await deps.loadVersionedIndex();
        const docs = index.flatMap((entry) => entry.docs);
        const doc =
          docs.find((d) => d.slug === slug) ?? docs.find((d) => d.slug === `${deps.currentVersion()}/${slug}`);
        if (!doc) {
          throw new ToolInputError(`No documentation page at "${input['path']}". Use search_docs or list_pages to find one.`);
        }
        const markdown = await deps.fetchText(sourcePath(doc));
        return { title: doc.title, url: docUrl(doc.slug), category: doc.category ?? '', markdown };
      },
    }),

    defineTool({
      name: 'navigate',
      title: 'Open a documentation page',
      description:
        'Shows the reader a page on this site, scrolled to a heading when the path has an #anchor ' +
        '(e.g. /docs/v1.0.0/operations/operating-mode/modes-and-capabilities#declaring-capabilities). ' +
        'Only paths on this site are accepted.',
      inputSchema: {
        type: 'object',
        properties: { path: { type: 'string', description: 'A site path or same-site URL, optionally with #anchor.' } },
        required: ['path'],
      },
      readOnly: false,
      run: async (input) => {
        const url = sameOriginUrl(requireString(input, 'path'), deps.origin);
        const target = `${url.pathname}${url.search}${url.hash}`;
        const ok = await deps.navigate(target);
        if (!ok) {
          throw new Error(`the router did not navigate to ${target}`);
        }
        return { navigatedTo: target };
      },
    }),
  ];
}

/**
 * The page's ModelContext, or null when the browser has no WebMCP. The spec moved the
 * getter from `navigator` to `document` in May 2026; early builds may still have the old one.
 */
export function findModelContext(doc: unknown, nav: unknown): ModelContextLike | null {
  for (const host of [doc, nav]) {
    const ctx = (host as { modelContext?: { registerTool?: unknown } } | null | undefined)?.modelContext;
    if (ctx && typeof ctx.registerTool === 'function') {
      return ctx as ModelContextLike;
    }
  }
  return null;
}

/**
 * Register every tool; aborting `signal` unregisters them. A tool the browser refuses is
 * logged by name and skipped, so one refusal does not take the rest down.
 * @returns how many tools registered.
 */
export async function registerDocsTools(
  ctx: ModelContextLike,
  tools: DocsTool[],
  signal: AbortSignal,
  logger: { warn(...args: unknown[]): void } = console,
): Promise<number> {
  let registered = 0;
  for (const tool of tools) {
    try {
      await ctx.registerTool(tool, { signal });
      registered++;
    } catch (error) {
      logger.warn(`WebMCP: could not register tool ${tool.name}: ${messageOf(error)}`);
    }
  }
  return registered;
}

// ---------------------------------------------------------------------------

interface ToolSpec {
  name: string;
  title: string;
  description: string;
  inputSchema: DocsTool['inputSchema'];
  readOnly: boolean;
  run(input: Record<string, unknown>): Promise<unknown>;
}

function defineTool(spec: ToolSpec): DocsTool {
  return {
    name: spec.name,
    title: spec.title,
    description: spec.description,
    inputSchema: spec.inputSchema,
    annotations: { readOnlyHint: spec.readOnly },
    async execute(input) {
      try {
        const value = await spec.run(input ?? {});
        return { content: [{ type: 'text', text: JSON.stringify(value) }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `${spec.name} failed: ${messageOf(error)}` }], isError: true };
      }
    },
  };
}

interface ScoredDoc {
  doc: SearchIndexDoc;
  score: number;
  snippet: string;
}

/**
 * Per term: a title match counts most, a category match next, and body occurrences add a
 * little, capped so a long page that repeats a word cannot outrank the page about it.
 * The total is then scaled by the share of query terms the page matches at all.
 */
const TITLE_WEIGHT = 10;
const CATEGORY_WEIGHT = 3;
const BODY_WEIGHT_PER_HIT = 0.5;
const BODY_HIT_CAP = 10;

function scoreDoc(doc: SearchIndexDoc, terms: string[]): ScoredDoc | null {
  const title = doc.title.toLowerCase();
  const category = (doc.category ?? '').toLowerCase();
  const chunks = doc.chunks.map((chunk) => ({ text: chunk.text, lower: chunk.text.toLowerCase() }));

  let score = 0;
  let matchedTerms = 0;
  for (const term of terms) {
    const bodyHits = chunks.reduce((sum, chunk) => sum + countOccurrences(chunk.lower, term), 0);
    const inTitle = title.includes(term);
    const inCategory = category.includes(term);
    if (inTitle || inCategory || bodyHits > 0) {
      matchedTerms++;
    }
    score += (inTitle ? TITLE_WEIGHT : 0) + (inCategory ? CATEGORY_WEIGHT : 0) + Math.min(bodyHits, BODY_HIT_CAP) * BODY_WEIGHT_PER_HIT;
  }
  if (matchedTerms === 0) {
    return null;
  }
  score *= matchedTerms / terms.length;

  let best = chunks[0];
  let bestHits = -1;
  for (const chunk of chunks) {
    const hits = terms.filter((term) => chunk.lower.includes(term)).length;
    if (hits > bestHits) {
      best = chunk;
      bestHits = hits;
    }
  }
  return { doc, score: Math.round(score * 10) / 10, snippet: snippetAround(best?.text ?? '', terms) };
}

function snippetAround(text: string, terms: string[]): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  const lower = flat.toLowerCase();
  const at = Math.min(...terms.map((t) => lower.indexOf(t)).filter((i) => i >= 0), Number.MAX_SAFE_INTEGER);
  const center = at === Number.MAX_SAFE_INTEGER ? 0 : at;
  const start = Math.max(0, center - SNIPPET_RADIUS);
  const end = Math.min(flat.length, center + SNIPPET_RADIUS);
  return `${start > 0 ? '…' : ''}${flat.slice(start, end)}${end < flat.length ? '…' : ''}`;
}

function countOccurrences(haystack: string, needle: string): number {
  let count = 0;
  for (let i = haystack.indexOf(needle); i >= 0; i = haystack.indexOf(needle, i + needle.length)) {
    count++;
  }
  return count;
}

function searchTerms(query: string): string[] {
  return [...new Set(query.toLowerCase().split(/[^\p{L}\p{N}_.-]+/u).filter((t) => t.length >= 2))];
}

function clampLimit(raw: unknown): number {
  const n = typeof raw === 'number' && Number.isFinite(raw) ? Math.floor(raw) : DEFAULT_SEARCH_LIMIT;
  return Math.min(Math.max(n, 1), MAX_SEARCH_LIMIT);
}

/** Resolve input against the site; anything that would leave the site is refused. */
function sameOriginUrl(input: string, origin: string): URL {
  let url: URL;
  try {
    url = new URL(input.trim(), `${origin}/`);
  } catch {
    throw new ToolInputError(`"${input}" is not a path on this site`);
  }
  if (url.origin !== origin || (url.protocol !== 'https:' && url.protocol !== 'http:')) {
    throw new ToolInputError(`"${input}" is not on this site (${origin}); only site paths are accepted`);
  }
  return url;
}

function sourcePath(doc: VersionedIndexDoc): string {
  const marker = '/src/assets/docs/';
  const at = doc.editUrl?.indexOf(marker) ?? -1;
  return at >= 0 ? `assets/docs/${doc.editUrl!.slice(at + marker.length)}` : `assets/docs/${doc.slug}.md`;
}

function docUrl(slug: string): string {
  return `/docs/${slug}`;
}

function trimSlashes(path: string): string {
  return path.replace(/^\/+|\/+$/g, '');
}

function requireString(input: Record<string, unknown>, key: string): string {
  const value = input[key];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ToolInputError(`"${key}" is required and must be a non-empty string`);
  }
  return value;
}

function optionalString(input: Record<string, unknown>, key: string): string | undefined {
  const value = input[key];
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined;
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
