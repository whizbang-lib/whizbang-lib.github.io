import { CommonModule } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, Output, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import {
  LearningNodeStatus,
  TECH_TREE_NODES,
  TREE_TIERS,
  TechTreeNode,
  TechTreeVideoRef,
  buildCourseProgressMarkdownLines,
} from '../data/learning-tech-tree.data';
import { LearningPathService } from '../services/learning-path.service';
import { VideoProgressUpdate, WbVideoComponent } from './wb-video.component';

@Component({
  selector: 'wb-topic-details-drawer',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, WbVideoComponent],
  template: `
    @if (open && node; as activeNode) {
      <aside
        class="lt-inspector lt-inspector-drawer"
        [style.--inspect-accent]="tierColor(activeNode.tree)"
        aria-label="Topic details"
      >
        <div class="lt-insp-header">
          <div style="flex:1;min-width:0;">
            <div class="lt-insp-kicker">
              <span>{{ activeNode.treeLabel }}</span>
              <span>&middot;</span>
              <span>Branch {{ activeNode.code }}</span>
              <span>&middot;</span>
              <span>{{ activeNode.seriesLabel }}</span>
              @if (activeNode.stoppingPointLabel) {
                <span class="lt-stop-badge">{{ activeNode.stoppingPointLabel }}</span>
              }
            </div>
            <h2>{{ activeNode.title }}</h2>
            <p class="lt-insp-summary">{{ activeNode.summary }}</p>
          </div>
          <div class="lt-drawer-actions">
            <button
              type="button"
              class="lt-drawer-pin"
              [class.pinned]="pinned"
              [attr.aria-pressed]="pinned"
              (click)="togglePin()"
              [title]="pinned ? 'Unpin panel (clicking outside closes it)' : 'Pin panel open (clicking outside keeps it open)'"
            >
              <i class="pi pi-thumbtack"></i>
              <span>{{ pinned ? 'Pinned' : 'Pin' }}</span>
            </button>
            <button
              type="button"
              class="lt-drawer-close"
              (click)="close()"
              title="Close details panel (Esc)"
              aria-label="Close details panel"
            >
              <i class="pi pi-times"></i>
            </button>
          </div>
        </div>

        <div class="lt-insp-cta mb-3">
          @if (showTheaterButton && activeNode.videos?.length) {
            <button type="button" class="lt-primary-cta" (click)="openTheater.emit(activeNode)">
              <i class="pi pi-play"></i> Theater View
            </button>
          }
          <a [routerLink]="activeNode.primaryRoute" (click)="onNavigateLink()" class="lt-secondary-cta no-underline">
            <i class="pi pi-book"></i>
            {{ activeNode.videoStatus === 'Available' ? 'Open Tutorial Docs' : 'Open Outline & Docs' }}
          </a>
          @if (showLearningTreeLink) {
            <a [routerLink]="['/learning-tree']" (click)="onNavigateLink()" class="lt-secondary-cta no-underline">
              <i class="pi pi-sitemap"></i> View Learning Tree
            </a>
          }
          <button type="button" class="lt-secondary-cta" (click)="planSubtree(activeNode.id)">
            <i class="pi pi-bookmark"></i> Plan With Prerequisites
          </button>
        </div>

        @if (feedbackMessage()) {
          <div class="lt-drawer-flash mb-2">{{ feedbackMessage() }}</div>
        }

        <div class="lt-insp-grid lt-insp-stack">
          @if (showVideoSection && activeVideo(activeNode); as vid) {
            <div class="lt-insp-box">
              <div class="lt-drawer-video-top">
                <h3>Watch Episode Here</h3>
                @if ((activeNode.videos?.length ?? 0) > 1) {
                  <div class="lt-ep-tabs">
                    @for (v of activeNode.videos!; track v.videoId) {
                      <button
                        type="button"
                        class="lt-ep-tab"
                        [class.active]="vid.videoId === v.videoId"
                        (click)="selectDrawerVideo(activeNode.id, v.videoId)"
                      >
                        {{ v.episode }}
                      </button>
                    }
                  </div>
                }
              </div>
              <wb-video
                [id]="vid.videoId"
                [title]="vid.title"
                [track]="vid.episode"
                [playlistId]="vid.playlistId ?? ''"
                variant="compact"
                [completed]="getStatus(activeNode.id) === 'learned' || pathService.isVideoWatched(vid.videoId)"
                [progressPct]="pathService.getVideoProgressPct(vid.videoId)"
                [allowManualToggle]="true"
                [showWatchHint]="true"
                (progressChanged)="onVideoProgress($event, activeNode.id)"
                (completedChanged)="onVideoCompletedToggle(vid.videoId, $event, activeNode.id)"
              />
            </div>
          }

          <!-- Progress & Actions -->
          <div class="lt-insp-box">
            <div class="lt-progress-head">
              <h3>My Progress on This Topic</h3>
              <button
                type="button"
                class="lt-complete-quick-btn"
                [class.done]="getStatus(activeNode.id) === 'learned'"
                (click)="toggleNodeComplete(activeNode.id)"
              >
                <i [class]="getStatus(activeNode.id) === 'learned' ? 'pi pi-check-circle' : 'pi pi-circle'"></i>
                {{
                  getStatus(activeNode.id) === 'learned'
                    ? 'Completed (Click to Mark Planned)'
                    : getStatus(activeNode.id) === 'planned'
                      ? 'Mark Planned as Complete'
                      : 'Mark Complete'
                }}
              </button>
            </div>
            <div class="lt-status-picker">
              @for (opt of statusOptions; track opt.value) {
                <button
                  type="button"
                  class="lt-pick-btn"
                  [class.active]="getStatus(activeNode.id) === opt.value"
                  (click)="pathService.setNodeStatus(activeNode.id, opt.value)"
                >
                  {{ opt.label }}
                </button>
              }
            </div>
          </div>

          <!-- Problems & Patterns -->
          <div class="lt-insp-box">
            <h3>Problems Solved</h3>
            <ul>
              @for (p of activeNode.problemsSolved; track p) {
                <li>{{ p }}</li>
              }
            </ul>

            <h3 class="mt-3">Patterns Used / Enforced</h3>
            <div class="lt-tag-wrap">
              @for (pat of activeNode.patternsUsed; track pat) {
                <span class="lt-pattern-chip">{{ pat }}</span>
              }
            </div>
          </div>

          <!-- Capabilities, Prerequisites & Unlocks -->
          <div class="lt-insp-box">
            <h3>Whizbang Capabilities</h3>
            <ul>
              @for (c of activeNode.capabilities; track c) {
                <li>{{ c }}</li>
              }
            </ul>

            <div class="lt-rel-group">
              <div>
                <div class="lt-rel-title">
                  Prerequisites ({{ activeNode.prerequisites.length === 0 ? 'None — Starting Point' : activeNode.prerequisites.length }})
                </div>
                <div class="lt-tag-wrap">
                  @for (pre of prerequisitesOf(activeNode); track pre.id) {
                    <button type="button" class="lt-rel-chip" (click)="selectNode.emit(pre.id)">
                      {{ pre.code }} &middot; {{ pre.shortTitle }}
                    </button>
                  }
                  @if (activeNode.prerequisites.length === 0) {
                    <span class="lt-muted-text">No prerequisites required — you can start right here.</span>
                  }
                </div>
              </div>

              <div>
                <div class="lt-rel-title">Directly Unlocks ({{ unlocksOf(activeNode).length }})</div>
                <div class="lt-tag-wrap">
                  @for (u of unlocksOf(activeNode); track u.id) {
                    <button type="button" class="lt-rel-chip" (click)="selectNode.emit(u.id)">
                      {{ u.code }} &middot; {{ u.shortTitle }} &rarr;
                    </button>
                  }
                  @if (unlocksOf(activeNode).length === 0) {
                    <span class="lt-muted-text">Terminal milestone in this branch.</span>
                  }
                </div>
              </div>
            </div>
          </div>

          <!-- Notes, Q&A & Doc Links -->
          <div class="lt-insp-box">
            <label class="lt-notes-label" for="node-study-notes">My Notes for {{ activeNode.shortTitle }}</label>
            <textarea
              id="node-study-notes"
              rows="3"
              class="lt-textarea"
              placeholder="Capture questions, project adoption ideas, or key takeaways..."
              [ngModel]="getNote(activeNode.id)"
              (ngModelChange)="pathService.setNodeNote(activeNode.id, $event)"
            ></textarea>

            <h3 class="mt-3">Ask a Question (GitHub Q&amp;A)</h3>
            <div class="lt-question-box">
              <textarea
                id="node-question-input"
                rows="3"
                class="lt-textarea"
                placeholder="Ask a question about {{ activeNode.shortTitle }} to post in GitHub Discussions..."
                [ngModel]="getQuestionDraft(activeNode.id)"
                (ngModelChange)="setQuestionDraft(activeNode.id, $event)"
              ></textarea>
              <div class="lt-question-actions">
                <a
                  [href]="buildDiscussionUrl(activeNode)"
                  target="_blank"
                  rel="noopener"
                  class="lt-gh-ask-btn no-underline"
                >
                  <i class="pi pi-github"></i>
                  Post to GitHub Q&amp;A
                </a>
                @if (getNote(activeNode.id).trim()) {
                  <button
                    type="button"
                    class="lt-secondary-cta"
                    (click)="copyNoteToQuestion(activeNode.id)"
                    title="Copy your saved note into the question box"
                  >
                    Use My Note
                  </button>
                }
              </div>
            </div>

            <h3 class="mt-3">Documentation &amp; Lessons</h3>
            <div class="lt-doc-links">
              @for (link of activeNode.docLinks; track link.route) {
                <a [routerLink]="link.route" (click)="onNavigateLink()" class="lt-doc-link">
                  <i class="pi pi-arrow-right"></i> {{ link.label }}
                </a>
              }
            </div>
          </div>
        </div>
      </aside>
    }
  `,
  styles: [`
    .lt-inspector {
      background: var(--wb-surface-card, #111827);
      border: 1px solid var(--wb-surface-border, rgba(148, 163, 184, 0.25));
      border-top: 4px solid var(--inspect-accent, #18D3ED);
      border-radius: 14px;
      padding: 1rem 1.15rem;
      color: var(--wb-text-primary);
    }

    .lt-inspector-drawer {
      position: fixed;
      top: 72px;
      right: 16px;
      bottom: 16px;
      width: min(490px, calc(100vw - 32px));
      z-index: 10020;
      overflow-y: auto;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.52), 0 0 0 1px rgba(148, 163, 184, 0.18);
      animation: ltDrawerIn 0.18s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes ltDrawerIn {
      from { opacity: 0; transform: translateX(22px); }
      to { opacity: 1; transform: translateX(0); }
    }

    .lt-insp-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 0.75rem;
      padding-bottom: 0.85rem;
      border-bottom: 1px solid var(--wb-surface-border);
      margin-bottom: 0.9rem;
    }

    .lt-insp-kicker {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.4rem;
      font-size: 0.78rem;
      font-weight: 700;
      color: var(--wb-text-secondary);
      margin-bottom: 0.3rem;
    }

    .lt-stop-badge {
      font-size: 0.64rem;
      font-weight: 700;
      padding: 0.12rem 0.42rem;
      border-radius: 5px;
      background: rgba(16, 185, 129, 0.18);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.45);
    }

    .lt-insp-header h2 { margin: 0 0 0.35rem; font-size: 1.22rem; font-weight: 800; line-height: 1.25; }
    .lt-insp-summary { margin: 0; color: var(--wb-text-secondary); line-height: 1.5; font-size: 0.88rem; }

    .lt-drawer-actions {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      flex-shrink: 0;
    }

    .lt-drawer-pin {
      height: 32px;
      padding: 0 0.65rem;
      border-radius: 8px;
      border: 1px solid var(--wb-surface-border);
      background: var(--wb-surface-section);
      color: var(--wb-text-secondary);
      font-size: 0.78rem;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      cursor: pointer;
    }
    .lt-drawer-pin:hover { border-color: var(--inspect-accent, #18D3ED); color: var(--wb-text-primary); }
    .lt-drawer-pin.pinned {
      border-color: var(--inspect-accent, #18D3ED);
      background: color-mix(in srgb, var(--inspect-accent, #18D3ED) 16%, transparent);
      color: var(--inspect-accent, #18D3ED);
      box-shadow: 0 0 0 1px var(--inspect-accent, #18D3ED);
    }

    .lt-drawer-close {
      flex-shrink: 0;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      border: 1px solid var(--wb-surface-border);
      background: var(--wb-surface-section);
      color: var(--wb-text-primary);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
    .lt-drawer-close:hover { border-color: var(--inspect-accent, #18D3ED); }

    .lt-insp-cta { display: flex; gap: 0.5rem; flex-wrap: wrap; }

    .lt-primary-cta {
      display: inline-flex;
      align-items: center;
      gap: 0.42rem;
      padding: 0.45rem 0.85rem;
      font-size: 0.82rem;
      font-weight: 700;
      border-radius: 8px;
      border: 1px solid #2563eb;
      background: linear-gradient(135deg, #2563eb, #4f46e5);
      color: #ffffff !important;
      cursor: pointer;
    }

    .lt-secondary-cta {
      display: inline-flex;
      align-items: center;
      gap: 0.42rem;
      padding: 0.45rem 0.85rem;
      font-size: 0.82rem;
      font-weight: 600;
      border-radius: 8px;
      border: 1px solid var(--wb-surface-border);
      background: var(--wb-surface-section);
      color: var(--wb-text-primary);
      cursor: pointer;
    }
    .lt-secondary-cta:hover { border-color: #2563eb; }

    .lt-drawer-flash {
      font-size: 0.8rem;
      font-weight: 600;
      color: #10b981;
    }

    .lt-insp-grid.lt-insp-stack {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1rem;
    }

    .lt-insp-box h3 {
      margin: 0 0 0.45rem;
      font-size: 0.84rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--wb-text-secondary);
      font-weight: 800;
    }
    .lt-insp-box ul {
      margin: 0;
      padding-left: 1.15rem;
      display: flex;
      flex-direction: column;
      gap: 0.32rem;
      font-size: 0.87rem;
      line-height: 1.45;
    }

    .lt-drawer-video-top,
    .lt-progress-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-bottom: 0.55rem;
    }
    .lt-drawer-video-top h3,
    .lt-progress-head h3 { margin: 0; }

    .lt-ep-tabs { display: inline-flex; gap: 0.35rem; flex-wrap: wrap; }
    .lt-ep-tab {
      padding: 0.25rem 0.6rem;
      border-radius: 999px;
      border: 1px solid var(--wb-surface-border);
      background: var(--wb-surface-section);
      color: var(--wb-text-secondary);
      font-size: 0.74rem;
      font-weight: 700;
      cursor: pointer;
    }
    .lt-ep-tab.active {
      border-color: var(--inspect-accent, #2563eb);
      background: color-mix(in srgb, var(--inspect-accent, #2563eb) 18%, transparent);
      color: var(--wb-text-primary);
    }

    .lt-complete-quick-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.28rem 0.7rem;
      border-radius: 999px;
      border: 1px solid #f59e0b;
      background: rgba(245, 158, 11, 0.14);
      color: #fbbf24;
      font-size: 0.75rem;
      font-weight: 700;
      cursor: pointer;
    }
    .lt-complete-quick-btn.done {
      border-color: #10b981;
      background: rgba(16, 185, 129, 0.18);
      color: #34d399;
    }

    .lt-status-picker {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.4rem;
      margin-bottom: 0.5rem;
    }
    .lt-pick-btn {
      padding: 0.42rem 0.6rem;
      border-radius: 8px;
      border: 1px solid var(--wb-surface-border);
      background: var(--wb-surface-section);
      color: var(--wb-text-primary);
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
    }
    .lt-pick-btn.active {
      border-color: #2563eb;
      background: rgba(37, 99, 235, 0.12);
      font-weight: 700;
    }

    .lt-tag-wrap { display: flex; gap: 0.35rem; flex-wrap: wrap; }
    .lt-pattern-chip {
      font-size: 0.76rem;
      font-weight: 600;
      padding: 0.22rem 0.55rem;
      border-radius: 6px;
      background: var(--wb-surface-section);
      border: 1px solid var(--wb-surface-border);
    }

    .lt-rel-group { display: flex; flex-direction: column; gap: 0.7rem; margin-top: 0.9rem; }
    .lt-rel-title { font-size: 0.78rem; font-weight: 700; color: var(--wb-text-secondary); margin-bottom: 0.25rem; }
    .lt-rel-chip {
      font-size: 0.76rem;
      font-weight: 600;
      padding: 0.24rem 0.55rem;
      border-radius: 6px;
      border: 1px solid var(--wb-surface-border);
      background: var(--wb-surface-section);
      color: var(--wb-text-primary);
      cursor: pointer;
    }
    .lt-rel-chip:hover { border-color: #2563eb; }
    .lt-muted-text { font-size: 0.82rem; color: var(--wb-text-secondary); }

    .lt-notes-label { display: block; font-size: 0.78rem; font-weight: 700; margin-bottom: 0.25rem; color: var(--wb-text-secondary); }
    .lt-textarea {
      width: 100%;
      resize: vertical;
      padding: 0.45rem 0.7rem;
      border-radius: 8px;
      border: 1px solid var(--wb-surface-border);
      background: var(--wb-surface-ground);
      color: var(--wb-text-primary);
      font-family: inherit;
      font-size: 0.86rem;
    }

    .lt-question-box { display: flex; flex-direction: column; gap: 0.5rem; }
    .lt-question-actions { display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; }
    .lt-gh-ask-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.42rem;
      padding: 0.45rem 0.85rem;
      font-size: 0.82rem;
      font-weight: 700;
      border-radius: 8px;
      border: 1px solid #334155;
      background: #0f172a;
      color: #f8fafc !important;
      cursor: pointer;
    }
    .lt-gh-ask-btn:hover { border-color: var(--inspect-accent, #18D3ED); background: #1e293b; }

    .lt-doc-links { display: flex; flex-direction: column; gap: 0.35rem; }
    .lt-doc-link {
      display: inline-flex;
      align-items: center;
      gap: 0.38rem;
      font-size: 0.86rem;
      font-weight: 600;
      color: var(--wb-primary, #2563eb);
      text-decoration: none;
    }
    .lt-doc-link:hover { text-decoration: underline; }
  `],
})
export class WbTopicDetailsDrawerComponent {
  readonly pathService = inject(LearningPathService);

  @Input() node: TechTreeNode | null = null;
  @Input() open = false;
  @Input() pinned = false;
  @Input() showTheaterButton = false;
  @Input() showLearningTreeLink = false;
  @Input() showVideoSection = true;

  @Output() openChange = new EventEmitter<boolean>();
  @Output() pinnedChange = new EventEmitter<boolean>();
  @Output() selectNode = new EventEmitter<string>();
  @Output() openTheater = new EventEmitter<TechTreeNode>();
  @Output() backdropPaused = new EventEmitter<void>();

  readonly statusOptions: { value: LearningNodeStatus; label: string }[] = [
    { value: 'not-started', label: 'Not Started' },
    { value: 'planned', label: 'In My Plan' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'learned', label: 'Learned' },
  ];

  private readonly nodeById = new Map(TECH_TREE_NODES.map(n => [n.id, n]));
  private readonly questionDrafts = signal<Record<string, string>>({});
  private readonly drawerVideoByNode = signal<Record<string, string>>({});
  readonly feedbackMessage = signal<string>('');

  tierColor(tree: TechTreeNode['tree']): string {
    return TREE_TIERS[tree].color;
  }

  getStatus(nodeId: string): LearningNodeStatus {
    return this.pathService.getNodeStatus(nodeId);
  }

  getNote(nodeId: string): string {
    return this.pathService.getNodeNote(nodeId);
  }

  getQuestionDraft(nodeId: string): string {
    return this.questionDrafts()[nodeId] ?? '';
  }

  setQuestionDraft(nodeId: string, value: string): void {
    this.questionDrafts.update(cur => ({ ...cur, [nodeId]: value }));
  }

  copyNoteToQuestion(nodeId: string): void {
    const note = this.getNote(nodeId).trim();
    if (note) {
      this.setQuestionDraft(nodeId, note);
    }
  }

  activeVideo(node: TechTreeNode): TechTreeVideoRef | null {
    const list = node.videos;
    if (!list || list.length === 0) return null;
    const chosenId = this.drawerVideoByNode()[node.id];
    return list.find(v => v.videoId === chosenId) ?? list[0];
  }

  selectDrawerVideo(nodeId: string, videoId: string): void {
    this.drawerVideoByNode.update(cur => ({ ...cur, [nodeId]: videoId }));
  }

  prerequisitesOf(node: TechTreeNode): TechTreeNode[] {
    return node.prerequisites.map(id => this.nodeById.get(id)).filter((n): n is TechTreeNode => !!n);
  }

  unlocksOf(node: TechTreeNode): TechTreeNode[] {
    return TECH_TREE_NODES.filter(n => n.prerequisites.includes(node.id));
  }

  planSubtree(nodeId: string): void {
    this.pathService.addClosureToPlan([nodeId]);
    this.flash('Added this topic and its prerequisites to your plan.');
  }

  onVideoProgress(update: VideoProgressUpdate, nodeId: string): void {
    this.pathService.recordVideoProgress(update.videoId, update.progressPct, update.completed, nodeId);
  }

  onVideoCompletedToggle(videoId: string, completed: boolean, nodeId: string): void {
    this.pathService.setVideoWatched(videoId, completed, nodeId);
    this.flash(completed ? 'Marked completed!' : 'Reverted back to Planned.');
  }

  toggleNodeComplete(nodeId: string): void {
    const next: LearningNodeStatus = this.getStatus(nodeId) === 'learned' ? 'planned' : 'learned';
    this.pathService.setNodeStatus(nodeId, next);
  }

  buildDiscussionUrl(node: TechTreeNode): string {
    const raw = this.getQuestionDraft(node.id).trim();
    const firstLine = raw.split(/\r?\n/)[0]?.trim() ?? '';
    const titleBody = firstLine ? (firstLine.length > 72 ? `${firstLine.slice(0, 69)}...` : firstLine) : node.shortTitle;
    const title = `[Learning Tree · ${node.code}] ${titleBody}`;
    const bodyLines = [
      `**Topic:** ${node.title} (\`${node.code}\`)`,
      `**Series:** ${node.treeLabel} (${node.seriesLabel})`,
      `**Reference:** https://whizba.ng${node.primaryRoute}`,
      `**Learning Tree:** https://whizba.ng/learning-tree`,
      '',
      '### Question',
      raw || '_Write your question here..._',
      ...buildCourseProgressMarkdownLines(id => this.getStatus(id)),
    ];
    const params = new URLSearchParams({
      category: 'q-a',
      title,
      body: bodyLines.join('\n'),
    });
    return `https://github.com/whizbang-lib/whizbang/discussions/new?${params.toString()}`;
  }

  togglePin(): void {
    this.pinnedChange.emit(!this.pinned);
  }

  close(): void {
    this.openChange.emit(false);
  }

  onNavigateLink(): void {
    if (!this.pinned) {
      this.close();
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.open && !document.querySelector('.lt-theater-modal')) {
      this.close();
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.open || this.pinned || document.querySelector('.lt-theater-modal')) return;
    const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
    const kept = path.some(
      el =>
        el instanceof Element &&
        (el.classList.contains('lt-inspector-drawer') ||
          el.classList.contains('lt-theater-modal') ||
          el.classList.contains('lt-node-card') ||
          el.classList.contains('lt-show-details-btn') ||
          el.classList.contains('doc-show-details-btn'))
    );
    if (!kept) {
      const target = event.target as Element | null;
      if (target?.closest('.lt-inspector-drawer, .lt-theater-modal, .lt-node-card, .lt-show-details-btn, .doc-show-details-btn')) {
        return;
      }
      this.close();
    }
  }

  private flash(msg: string): void {
    this.feedbackMessage.set(msg);
    setTimeout(() => {
      if (this.feedbackMessage() === msg) {
        this.feedbackMessage.set('');
      }
    }, 3000);
  }
}
