import { Injectable, computed, effect, signal } from '@angular/core';
import {
  LEARNING_GOAL_PRESETS,
  LearningNodeStatus,
  TECH_TREE_NODES,
  computePrerequisiteClosure,
} from '../data/learning-tech-tree.data';

export interface WatchedVideoRecord {
  progressPct: number;
  completed: boolean;
  updatedAt: string;
}

export interface SavedLearningPathState {
  version: 1;
  activeGoalId: string;
  goalStatement: string;
  statuses: Record<string, LearningNodeStatus>;
  notes: Record<string, string>;
  watchedVideos?: Record<string, WatchedVideoRecord>;
  updatedAt: string;
}

const STORAGE_KEY = 'whizbang-learning-path-v1';

const DEFAULT_STATE: SavedLearningPathState = {
  version: 1,
  activeGoalId: 'local-event-store',
  goalStatement: '',
  statuses: {},
  notes: {},
  watchedVideos: {},
  updatedAt: new Date(0).toISOString(),
};

@Injectable({
  providedIn: 'root',
})
export class LearningPathService {
  private readonly state = signal<SavedLearningPathState>(this.loadInitialState());

  readonly activeGoalId = computed(() => this.state().activeGoalId);
  readonly goalStatement = computed(() => this.state().goalStatement);
  readonly statuses = computed(() => this.state().statuses);
  readonly notes = computed(() => this.state().notes);
  readonly watchedVideos = computed(() => this.state().watchedVideos ?? {});
  readonly updatedAt = computed(() => this.state().updatedAt);

  readonly activeGoalPreset = computed(() => {
    const id = this.state().activeGoalId;
    return LEARNING_GOAL_PRESETS.find(g => g.id === id) ?? LEARNING_GOAL_PRESETS[1];
  });

  readonly activeGoalClosure = computed(() => {
    const preset = this.activeGoalPreset();
    return computePrerequisiteClosure(preset.targetNodeIds);
  });

  readonly stats = computed(() => {
    const st = this.state().statuses;
    const goalSet = this.activeGoalClosure();
    let learned = 0;
    let inProgress = 0;
    let planned = 0;
    let goalDone = 0;

    for (const node of TECH_TREE_NODES) {
      const s = st[node.id] ?? 'not-started';
      if (s === 'learned') learned++;
      else if (s === 'in-progress') inProgress++;
      else if (s === 'planned') planned++;

      if (goalSet.has(node.id) && s === 'learned') {
        goalDone++;
      }
    }

    const total = TECH_TREE_NODES.length;
    const goalTotal = goalSet.size;
    return {
      total,
      learned,
      inProgress,
      planned,
      remaining: total - learned,
      overallPercent: total > 0 ? Math.round((learned / total) * 100) : 0,
      goalTotal,
      goalDone,
      goalPercent: goalTotal > 0 ? Math.round((goalDone / goalTotal) * 100) : 0,
    };
  });

  constructor() {
    effect(() => {
      this.persist(this.state());
    });
  }

  getNodeStatus(nodeId: string): LearningNodeStatus {
    return this.state().statuses[nodeId] ?? 'not-started';
  }

  getNodeNote(nodeId: string): string {
    return this.state().notes[nodeId] ?? '';
  }

  getVideoWatchRecord(videoId: string): WatchedVideoRecord | null {
    return this.state().watchedVideos?.[videoId] ?? null;
  }

  isVideoWatched(videoId: string): boolean {
    return !!this.state().watchedVideos?.[videoId]?.completed;
  }

  getVideoProgressPct(videoId: string): number {
    return this.state().watchedVideos?.[videoId]?.progressPct ?? 0;
  }

  recordVideoProgress(
    videoId: string,
    progressPct: number,
    completed: boolean,
    targetNodeId?: string
  ): void {
    const clampedPct = Math.max(0, Math.min(100, Math.round(progressPct)));
    this.state.update(cur => {
      const prevMap = cur.watchedVideos ?? {};
      const prev = prevMap[videoId];
      const nextPct = Math.max(prev?.progressPct ?? 0, clampedPct);
      const nextCompleted = !!prev?.completed || completed;
      const nextStatuses = { ...cur.statuses };

      if (targetNodeId) {
        const curStatus = nextStatuses[targetNodeId] ?? 'not-started';
        if (completed && !prev?.completed) {
          nextStatuses[targetNodeId] = 'learned';
        } else if (!nextCompleted && nextPct >= 5 && (curStatus === 'not-started' || curStatus === 'planned')) {
          nextStatuses[targetNodeId] = 'in-progress';
        }
      }

      return {
        ...cur,
        statuses: nextStatuses,
        watchedVideos: {
          ...prevMap,
          [videoId]: {
            progressPct: nextCompleted ? 100 : nextPct,
            completed: nextCompleted,
            updatedAt: new Date().toISOString(),
          },
        },
        updatedAt: new Date().toISOString(),
      };
    });
  }

  setVideoWatched(videoId: string, watched: boolean, targetNodeId?: string): void {
    this.state.update(cur => {
      const prevMap = cur.watchedVideos ?? {};
      const prev = prevMap[videoId];
      const nextStatuses = { ...cur.statuses };

      if (targetNodeId) {
        if (watched) {
          nextStatuses[targetNodeId] = 'learned';
        } else if (nextStatuses[targetNodeId] === 'learned') {
          nextStatuses[targetNodeId] = 'planned';
        }
      }

      return {
        ...cur,
        statuses: nextStatuses,
        watchedVideos: {
          ...prevMap,
          [videoId]: {
            progressPct: watched ? 100 : Math.min(prev?.progressPct ?? 0, 85),
            completed: watched,
            updatedAt: new Date().toISOString(),
          },
        },
        updatedAt: new Date().toISOString(),
      };
    });
  }

  arePrerequisitesMet(nodeId: string): boolean {
    const node = TECH_TREE_NODES.find(n => n.id === nodeId);
    if (!node) return true;
    const st = this.state().statuses;
    return node.prerequisites.every(p => st[p] === 'learned');
  }

  setNodeStatus(nodeId: string, status: LearningNodeStatus): void {
    this.state.update(cur => {
      const nextStatuses = { ...cur.statuses };
      if (status === 'not-started') {
        delete nextStatuses[nodeId];
      } else {
        nextStatuses[nodeId] = status;
      }
      return {
        ...cur,
        statuses: nextStatuses,
        updatedAt: new Date().toISOString(),
      };
    });
  }

  setNodeNote(nodeId: string, note: string): void {
    this.state.update(cur => {
      const nextNotes = { ...cur.notes };
      if (!note.trim()) {
        delete nextNotes[nodeId];
      } else {
        nextNotes[nodeId] = note;
      }
      return {
        ...cur,
        notes: nextNotes,
        updatedAt: new Date().toISOString(),
      };
    });
  }

  setActiveGoal(goalId: string, autoPlanMissing = false): void {
    const preset = LEARNING_GOAL_PRESETS.find(g => g.id === goalId);
    if (!preset) return;
    const closure = computePrerequisiteClosure(preset.targetNodeIds);

    this.state.update(cur => {
      const nextStatuses = { ...cur.statuses };
      if (autoPlanMissing) {
        for (const id of closure) {
          if (!nextStatuses[id] || nextStatuses[id] === 'not-started') {
            nextStatuses[id] = 'planned';
          }
        }
      }
      return {
        ...cur,
        activeGoalId: goalId,
        statuses: nextStatuses,
        updatedAt: new Date().toISOString(),
      };
    });
  }

  addClosureToPlan(targetNodeIds: string[]): void {
    const closure = computePrerequisiteClosure(targetNodeIds);
    this.state.update(cur => {
      const nextStatuses = { ...cur.statuses };
      for (const id of closure) {
        if (!nextStatuses[id] || nextStatuses[id] === 'not-started') {
          nextStatuses[id] = 'planned';
        }
      }
      return {
        ...cur,
        statuses: nextStatuses,
        updatedAt: new Date().toISOString(),
      };
    });
  }

  setGoalStatement(statement: string): void {
    this.state.update(cur => ({
      ...cur,
      goalStatement: statement,
      updatedAt: new Date().toISOString(),
    }));
  }

  exportJson(): string {
    return JSON.stringify(this.state(), null, 2);
  }

  importJson(raw: string): { ok: true } | { ok: false; error: string } {
    try {
      const parsed = JSON.parse(raw) as Partial<SavedLearningPathState>;
      if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
        return { ok: false, error: 'Unsupported or invalid learning path format (expected version 1).' };
      }
      const validIds = new Set(TECH_TREE_NODES.map(n => n.id));
      const cleanStatuses: Record<string, LearningNodeStatus> = {};
      if (parsed.statuses && typeof parsed.statuses === 'object') {
        for (const [k, v] of Object.entries(parsed.statuses)) {
          if (validIds.has(k) && (v === 'planned' || v === 'in-progress' || v === 'learned')) {
            cleanStatuses[k] = v;
          }
        }
      }
      const cleanNotes: Record<string, string> = {};
      if (parsed.notes && typeof parsed.notes === 'object') {
        for (const [k, v] of Object.entries(parsed.notes)) {
          if (validIds.has(k) && typeof v === 'string' && v.trim()) {
            cleanNotes[k] = v;
          }
        }
      }
      const cleanWatched: Record<string, WatchedVideoRecord> = {};
      if (parsed.watchedVideos && typeof parsed.watchedVideos === 'object') {
        for (const [vid, rec] of Object.entries(parsed.watchedVideos)) {
          if (vid && rec && typeof rec === 'object') {
            cleanWatched[vid] = {
              progressPct: typeof rec.progressPct === 'number' ? Math.max(0, Math.min(100, rec.progressPct)) : 0,
              completed: !!rec.completed,
              updatedAt: typeof rec.updatedAt === 'string' ? rec.updatedAt : new Date().toISOString(),
            };
          }
        }
      }
      this.state.set({
        version: 1,
        activeGoalId:
          typeof parsed.activeGoalId === 'string' &&
          LEARNING_GOAL_PRESETS.some(g => g.id === parsed.activeGoalId)
            ? parsed.activeGoalId
            : 'local-event-store',
        goalStatement: typeof parsed.goalStatement === 'string' ? parsed.goalStatement : '',
        statuses: cleanStatuses,
        notes: cleanNotes,
        watchedVideos: cleanWatched,
        updatedAt: new Date().toISOString(),
      });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Invalid JSON syntax.' };
    }
  }

  resetAll(): void {
    this.state.set({
      ...DEFAULT_STATE,
      updatedAt: new Date().toISOString(),
    });
  }

  private loadInitialState(): SavedLearningPathState {
    if (typeof window === 'undefined' || !window.localStorage) {
      return DEFAULT_STATE;
    }
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return DEFAULT_STATE;
      const parsed = JSON.parse(saved) as Partial<SavedLearningPathState>;
      if (parsed && parsed.version === 1) {
        return {
          version: 1,
          activeGoalId: parsed.activeGoalId ?? 'local-event-store',
          goalStatement: parsed.goalStatement ?? '',
          statuses: parsed.statuses ?? {},
          notes: parsed.notes ?? {},
          watchedVideos: parsed.watchedVideos ?? {},
          updatedAt: parsed.updatedAt ?? new Date().toISOString(),
        };
      }
    } catch {
      // Ignore corrupt local storage and reset cleanly.
    }
    return DEFAULT_STATE;
  }

  private persist(value: SavedLearningPathState): void {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors gracefully.
    }
  }
}
