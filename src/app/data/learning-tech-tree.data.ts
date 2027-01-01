import videosCatalog from '../../assets/data/videos.json';
import treeCatalog from '../../assets/data/learning-tree.json';

export type TreeTierId = 'tree-0' | 'tree-1' | 'tree-2' | 'tree-3';

export type LearningNodeStatus = 'not-started' | 'planned' | 'in-progress' | 'learned';

export interface TechDocLink {
  label: string;
  route: string;
}

export type VideoCatalogStatus = 'Available' | 'Coming Soon' | 'Disabled';

export interface VideoCatalogEntry {
  key: string;
  videoId: string;
  episode: string;
  title: string;
  playlistId?: string;
  startSeconds?: number;
  duration?: string;
  slug?: string;
  status: VideoCatalogStatus;
}

export interface TechTreeVideoRef {
  videoKey: string;
  videoId: string;
  episode: string;
  title: string;
  playlistId?: string;
  startSeconds?: number;
  duration?: string;
}

export interface TechTreeNode {
  id: string;
  code: string;
  tree: TreeTierId;
  treeLabel: string;
  col: number;
  row: number;
  title: string;
  shortTitle: string;
  summary: string;
  isEntryRoot?: boolean;
  stoppingPointLabel?: string;
  prerequisites: string[];
  detailIds: string[];
  problemsSolved: string[];
  patternsUsed: string[];
  capabilities: string[];
  seriesLabel: string;
  primaryRoute: string;
  videoLabel: string;
  videoStatus: VideoCatalogStatus;
  videoKeys?: string[];
  videos?: TechTreeVideoRef[];
  docLinks: TechDocLink[];
}

export interface LearningGoalPreset {
  id: string;
  label: string;
  tagline: string;
  description: string;
  accentColor: string;
  targetNodeIds: string[];
}

export interface DocTopicVideoMatch {
  nodeId: string | null;
  nodeCode: string | null;
  nodeTitle: string;
  videos: TechTreeVideoRef[];
}

const rawVideos = videosCatalog.videos as Record<
  string,
  {
    videoId: string;
    episode: string;
    title: string;
    playlistId?: string;
    startSeconds?: number;
    duration?: string;
    slug?: string;
    status: string;
  }
>;

function normalizeVideoStatus(rawStatus: string | undefined, videoId: string): VideoCatalogStatus {
  if (rawStatus === 'Disabled') return 'Disabled';
  if (rawStatus === 'Coming Soon') return 'Coming Soon';
  if (rawStatus === 'Available' && videoId && !videoId.startsWith('planned:')) return 'Available';
  if (!rawStatus && videoId && !videoId.startsWith('planned:')) return 'Available';
  return 'Coming Soon';
}

const VIDEO_MAP: Record<string, VideoCatalogEntry> = Object.fromEntries(
  Object.entries(rawVideos).map(([key, v]) => [
    key,
    {
      ...v,
      key,
      status: normalizeVideoStatus(v.status, v.videoId),
    },
  ])
);

const VIDEO_BY_YT_ID: Record<string, VideoCatalogEntry> = Object.fromEntries(
  Object.values(VIDEO_MAP)
    .filter(v => !!v.videoId)
    .map(v => [v.videoId, v])
);

/** Resolve either a catalog key ("tutorial-01", "planned:tutorial-01") or raw YouTube ID from src/assets/data/videos.json. */
export function resolveVideoEntry(keyOrId: string): VideoCatalogEntry | null {
  if (!keyOrId || keyOrId === 'placeholder') return null;
  const normalized = keyOrId.startsWith('planned:') ? keyOrId.slice('planned:'.length) : keyOrId;
  return VIDEO_MAP[normalized] ?? VIDEO_BY_YT_ID[normalized] ?? null;
}

export function isVideoDisabled(keyOrId: string): boolean {
  return resolveVideoEntry(keyOrId)?.status === 'Disabled';
}

export function isVideoPlayable(entry: VideoCatalogEntry | null): entry is VideoCatalogEntry {
  return !!entry && entry.status === 'Available' && !!entry.videoId && !entry.videoId.startsWith('planned:');
}

function toVideoRef(key: string): TechTreeVideoRef | null {
  const entry = resolveVideoEntry(key);
  if (!isVideoPlayable(entry)) return null;
  return {
    videoKey: entry.key,
    videoId: entry.videoId,
    episode: entry.episode,
    title: entry.title,
    playlistId: entry.playlistId,
    startSeconds: entry.startSeconds,
    duration: entry.duration,
  };
}

export function resolveVideoKeys(keys?: string[]): TechTreeVideoRef[] {
  if (!keys?.length) return [];
  return keys.map(toVideoRef).filter((v): v is TechTreeVideoRef => !!v);
}

export const TREE_TIERS = treeCatalog.tiers as Record<
  TreeTierId,
  { id: TreeTierId; label: string; shortLabel: string; color: string; badgeBg: string }
>;

export const COL_HEADERS: string[] = treeCatalog.colHeaders;

export const WHIZBANG_FEATURED_VIDEOS: Record<'trailer' | 'startHere' | 'seriesMap', TechTreeVideoRef | null> = {
  trailer: toVideoRef(treeCatalog.featuredVideoKeys.trailer),
  startHere: toVideoRef(treeCatalog.featuredVideoKeys.startHere),
  seriesMap: toVideoRef(treeCatalog.featuredVideoKeys.seriesMap),
};

export const TECH_TREE_NODES: TechTreeNode[] = (treeCatalog.nodes as TechTreeNode[]).map(node => {
  const resolved = resolveVideoKeys(node.videoKeys);
  const entries = (node.videoKeys ?? [])
    .map(k => resolveVideoEntry(k))
    .filter((v): v is VideoCatalogEntry => !!v);
  const hasVisibleUpcoming = entries.some(v => v.status === 'Coming Soon');
  const allDisabled = entries.length > 0 && entries.every(v => v.status === 'Disabled');
  return {
    ...node,
    videos: resolved,
    videoStatus: resolved.length > 0 ? 'Available' : allDisabled ? 'Disabled' : hasVisibleUpcoming || !entries.length ? 'Coming Soon' : 'Coming Soon',
  };
});

export const LEARNING_GOAL_PRESETS: LearningGoalPreset[] = treeCatalog.goalPresets;

export const VIDEO_PLAYLISTS = videosCatalog.playlists as {
  learnWhizbang: string;
  series1: string;
  series2: string;
  series3: string;
  trailers: string;
};

export function getFeaturedCatalogVideos(): VideoCatalogEntry[] {
  return ['trailer', 'start-here', 'episode-00']
    .map(k => VIDEO_MAP[k])
    .filter((v): v is VideoCatalogEntry => !!v && v.status !== 'Disabled');
}

export function findNodeIdForVideoKey(videoKey: string): string | undefined {
  return TECH_TREE_NODES.find(n => n.videoKeys?.includes(videoKey))?.id;
}

export function getVideoCatalogItems(prefix: 'tutorial-' | 'module-' | 'course-'): VideoCatalogEntry[] {
  return Object.values(VIDEO_MAP).filter(
    v =>
      v.status !== 'Disabled' &&
      (v.key.startsWith(prefix) || (prefix === 'module-' && v.key === 'course-overview'))
  );
}

/** Compute transitive prerequisite closure (including targets) in deterministic order. */
export function computePrerequisiteClosure(targetIds: string[]): Set<string> {
  const byId = new Map(TECH_TREE_NODES.map(n => [n.id, n]));
  const result = new Set<string>();
  const stack = [...targetIds];
  while (stack.length > 0) {
    const cur = stack.pop()!;
    if (result.has(cur)) continue;
    const node = byId.get(cur);
    if (!node) continue;
    result.add(cur);
    for (const pre of node.prerequisites) {
      if (!result.has(pre)) stack.push(pre);
    }
  }
  return result;
}

function normalizeDocSlug(rawPath: string): string {
  return rawPath
    .replace(/^\/+/, '')
    .replace(/^docs\//, '')
    .replace(/^v\d+\.\d+\.\d+\//, '')
    .replace(/\/_folder$/, '')
    .replace(/\.md$/, '')
    .replace(/\/+$/, '');
}

export function buildCourseProgressMarkdownLines(
  getStatus: (nodeId: string) => LearningNodeStatus
): string[] {
  const groups: Record<LearningNodeStatus, TechTreeNode[]> = {
    learned: [],
    'in-progress': [],
    planned: [],
    'not-started': [],
  };
  for (const n of TECH_TREE_NODES) {
    groups[getStatus(n.id)].push(n);
  }
  const fmtFull = (arr: TechTreeNode[]) =>
    arr.length > 0 ? arr.map(n => `${n.code} (${n.shortTitle})`).join(', ') : '_None_';

  return [
    '',
    '### Learning Path Course Status',
    `- **Learned / Complete (${groups.learned.length}):** ${fmtFull(groups.learned)}`,
    `- **In Progress (${groups['in-progress'].length}):** ${fmtFull(groups['in-progress'])}`,
    `- **Planned (${groups.planned.length}):** ${fmtFull(groups.planned)}`,
    `- **Not Started (${groups['not-started'].length}):** ${groups['not-started'].length > 0 ? groups['not-started'].map(n => n.code).join(', ') : '_None_'}`,
  ];
}

/** Resolve the TechTreeNode matching any documentation URL (even when no companion video is uploaded yet). */
export function findTopicNodeForDocUrl(urlPath: string): TechTreeNode | null {
  const slug = normalizeDocSlug(urlPath);
  if (!slug) return null;

  for (const node of TECH_TREE_NODES) {
    const routes = [node.primaryRoute, ...node.docLinks.map(l => l.route)].map(normalizeDocSlug);
    if (routes.includes(slug)) {
      return node;
    }
  }

  for (const rule of treeCatalog.docPrefixVideoRules) {
    if (rule.nodeId && (slug === rule.prefix || slug.startsWith(`${rule.prefix}/`))) {
      return TECH_TREE_NODES.find(n => n.id === rule.nodeId) ?? null;
    }
  }

  return null;
}

/** Resolve companion YouTube videos for a documentation page route (driven by videos.json + learning-tree.json). */
export function findTopicVideosForDocUrl(urlPath: string): DocTopicVideoMatch | null {
  const slug = normalizeDocSlug(urlPath);
  if (!slug) {
    const startVideos = [WHIZBANG_FEATURED_VIDEOS.startHere, WHIZBANG_FEATURED_VIDEOS.seriesMap].filter(
      (v): v is TechTreeVideoRef => !!v
    );
    return startVideos.length > 0
      ? {
          nodeId: null,
          nodeCode: null,
          nodeTitle: 'Start Here: What is Whizbang?',
          videos: startVideos,
        }
      : null;
  }

  for (const node of TECH_TREE_NODES) {
    if (!node.videos?.length) continue;
    const routes = [node.primaryRoute, ...node.docLinks.map(l => l.route)].map(normalizeDocSlug);
    if (routes.includes(slug)) {
      return {
        nodeId: node.id,
        nodeCode: node.code,
        nodeTitle: node.shortTitle,
        videos: node.videos,
      };
    }
  }

  for (const rule of treeCatalog.docPrefixVideoRules) {
    if (slug === rule.prefix || slug.startsWith(`${rule.prefix}/`)) {
      const videos = resolveVideoKeys(rule.videoKeys);
      if (videos.length === 0) continue;
      const node = rule.nodeId ? TECH_TREE_NODES.find(n => n.id === rule.nodeId) : undefined;
      return {
        nodeId: node?.id ?? rule.nodeId,
        nodeCode: node?.code ?? null,
        nodeTitle: node?.shortTitle ?? rule.title,
        videos,
      };
    }
  }

  return null;
}
