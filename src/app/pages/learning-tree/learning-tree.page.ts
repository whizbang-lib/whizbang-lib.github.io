import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import {
  COL_HEADERS,
  LEARNING_GOAL_PRESETS,
  LearningNodeStatus,
  TECH_TREE_NODES,
  TREE_TIERS,
  TechTreeNode,
  TechTreeVideoRef,
  WHIZBANG_FEATURED_VIDEOS,
  buildCourseProgressMarkdownLines,
  computePrerequisiteClosure,
} from '../../data/learning-tech-tree.data';
import { LearningPathService } from '../../services/learning-path.service';
import { VideoProgressUpdate, WbVideoComponent } from '../../components/wb-video.component';
import { WbTopicDetailsDrawerComponent } from '../../components/wb-topic-details-drawer.component';

interface WireEdge {
  id: string;
  fromId: string;
  toId: string;
  path: string;
  color: string;
  markerId: string;
  highlighted: boolean;
  hovered: boolean;
  inGoal: boolean;
}

interface PositionedNode {
  node: TechTreeNode;
  x: number;
  y: number;
}

const CARD_W = 236;
const CARD_H = 122;
const COL_STEP = 360; // 124px trace gutter between every column
const ROW_STEP = 176; // 54px inter-row gutter for skip-column lanes
const PAD_X = 24;
const PAD_Y = 58;

interface RoutedEdgeSpec {
  id: string;
  fromPos: PositionedNode;
  toPos: PositionedNode;
  targetTree: TechTreeNode['tree'];
  kind: 'forward' | 'skip' | 'same-col-adj' | 'same-col-jump';
  sy: number;
  ty: number;
  xTrunk: number;
  yLane: number | null;
  xEnter: number;
}

/** Build an SVG path using silky smooth S-curves / Bézier sweeps while honoring row & column gutters. */
function buildSmoothTrackPath(spec: RoutedEdgeSpec): string {
  const { fromPos, toPos, kind, sy, ty, xTrunk, yLane, xEnter } = spec;

  if (kind === 'same-col-adj') {
    const x = fromPos.x + CARD_W * 0.5;
    return `M ${x} ${fromPos.y + CARD_H} L ${x} ${toPos.y}`;
  }

  if (kind === 'same-col-jump') {
    const xStart = fromPos.x;
    const yStart = fromPos.y + CARD_H - 22;
    const xDrop = Math.min(xEnter, toPos.x - 30);
    const xLeadOut = xStart - 12;
    const x2 = toPos.x;
    const xLeadIn = x2 - 18; // 8px+ straight horizontal shaft behind the 10px arrowhead
    return [
      `M ${xStart} ${yStart}`,
      `L ${xLeadOut} ${yStart}`,
      `C ${xDrop} ${yStart}, ${xDrop} ${yStart + 4}, ${xDrop} ${yStart + 22}`,
      `L ${xDrop} ${ty - 22}`,
      `C ${xDrop} ${ty - 4}, ${xDrop + 4} ${ty}, ${xLeadIn} ${ty}`,
      `L ${x2} ${ty}`,
    ].join(' ');
  }

  const x1 = fromPos.x + CARD_W;
  const x2 = toPos.x;

  if (kind === 'forward' || yLane === null) {
    if (Math.abs(ty - sy) < 2) {
      return `M ${x1} ${sy} L ${x2} ${ty}`;
    }
    const xLeadOut = x1 + 10;
    const xLeadIn = x2 - 22;
    const mid = Math.min(xTrunk, xLeadIn - 10);
    const c1x = Math.round(xLeadOut + (mid - xLeadOut) * 1.1);
    const c2x = Math.round(xLeadIn - (xLeadIn - mid) * 1.1);
    return `M ${x1} ${sy} L ${xLeadOut} ${sy} C ${c1x} ${sy}, ${c2x} ${ty}, ${xLeadIn} ${ty} L ${x2} ${ty}`;
  }

  // Skip-column: smooth exit curve into horizontal row-lane -> straight glide -> smooth climb into target arrowhead
  const sweep = 24;
  const xLeadOut = x1 + 8;
  const xEnterSafe = Math.min(xEnter, x2 - 28);
  const xLeadIn = x2 - 18;
  const xLaneStart = xTrunk + sweep;
  const xLaneEnd = xEnterSafe - sweep;

  if (xLaneEnd <= xLaneStart + 4) {
    return `M ${x1} ${sy} L ${xLeadOut} ${sy} C ${xTrunk} ${sy}, ${xEnterSafe} ${ty}, ${xLeadIn} ${ty} L ${x2} ${ty}`;
  }

  return [
    `M ${x1} ${sy}`,
    `L ${xLeadOut} ${sy}`,
    `C ${xTrunk + 4} ${sy}, ${xTrunk - 2} ${yLane}, ${xLaneStart} ${yLane}`,
    `L ${xLaneEnd} ${yLane}`,
    `C ${xEnterSafe + 2} ${yLane}, ${xEnterSafe - 4} ${ty}, ${xLeadIn} ${ty}`,
    `L ${x2} ${ty}`,
  ].join(' ');
}

/** Build an SVG path with distinct column-gutter channels, distinct row lanes, and clean 90-degree horizontal/vertical arrowheads. */
function buildOrthogonalTrackPath(spec: RoutedEdgeSpec): string {
  const { fromPos, toPos, kind, sy, ty, xTrunk, yLane, xEnter } = spec;
  const r = 7;

  if (kind === 'same-col-adj') {
    // Straight vertical drop from bottom edge of upper card into top edge of card directly below
    const x = fromPos.x + CARD_W * 0.5;
    const y1 = fromPos.y + CARD_H;
    const y2 = toPos.y;
    return `M ${x} ${y1} L ${x} ${y2}`;
  }

  if (kind === 'same-col-jump') {
    // Exit lower-left edge of source card, drop along its left gutter, enter target left edge at 90°
    const xStart = fromPos.x;
    const yStart = fromPos.y + CARD_H - 22;
    const xDrop = Math.min(xEnter, toPos.x - 30);
    const x2 = toPos.x;
    const rad = 8;
    return [
      `M ${xStart} ${yStart}`,
      `L ${xDrop + rad} ${yStart}`,
      `Q ${xDrop} ${yStart}, ${xDrop} ${yStart + rad}`,
      `L ${xDrop} ${ty - rad}`,
      `Q ${xDrop} ${ty}, ${xDrop + rad} ${ty}`,
      `L ${x2} ${ty}`,
    ].join(' ');
  }

  const x1 = fromPos.x + CARD_W;
  const x2 = toPos.x;

  if (kind === 'forward' || yLane === null) {
    if (Math.abs(ty - sy) < 2) {
      return `M ${x1} ${sy} L ${x2} ${ty}`;
    }
    const dir = ty > sy ? 1 : -1;
    const rad = Math.min(r, Math.abs(ty - sy) / 2, Math.max(2, (xTrunk - x1) / 2), Math.max(2, (x2 - xTrunk) / 2));
    return [
      `M ${x1} ${sy}`,
      `L ${xTrunk - rad} ${sy}`,
      `Q ${xTrunk} ${sy}, ${xTrunk} ${sy + dir * rad}`,
      `L ${xTrunk} ${ty - dir * rad}`,
      `Q ${xTrunk} ${ty}, ${xTrunk + rad} ${ty}`,
      `L ${x2} ${ty}`,
    ].join(' ');
  }

  // Skip-column or distant-row trace: source gutter trunk -> dedicated inter-row lane -> target gutter entry -> 90-deg arrowhead
  const dir1 = yLane >= sy ? 1 : -1;
  const dir2 = ty >= yLane ? 1 : -1;
  const rad1 = Math.min(r, Math.abs(yLane - sy) / 2);
  const rad2 = Math.min(r, Math.abs(ty - yLane) / 2);

  return [
    `M ${x1} ${sy}`,
    `L ${xTrunk - rad1} ${sy}`,
    `Q ${xTrunk} ${sy}, ${xTrunk} ${sy + dir1 * rad1}`,
    `L ${xTrunk} ${yLane - dir1 * rad1}`,
    `Q ${xTrunk} ${yLane}, ${xTrunk + rad1} ${yLane}`,
    `L ${xEnter - rad2} ${yLane}`,
    `Q ${xEnter} ${yLane}, ${xEnter} ${yLane + dir2 * rad2}`,
    `L ${xEnter} ${ty - dir2 * rad2}`,
    `Q ${xEnter} ${ty}, ${xEnter + rad2} ${ty}`,
    `L ${x2} ${ty}`,
  ].join(' ');
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ButtonModule, WbVideoComponent, WbTopicDetailsDrawerComponent],
  template: `
    <div class="lt-page">
      <!-- Header & Personal Learning Path Summary -->
      <header class="lt-header">
        <div>
          <div class="lt-eyebrow">Interactive Curriculum Roadmap &middot; Whizbang Technology Tree</div>
          <h1>Whizbang Learning Tech Tree</h1>
          <p class="lt-lead">
            Start at any starting point on the left, trace how capabilities combine, and stop cleanly wherever your product's problems end
            (from a Mediator-only app or single-DB Event Store up to a full multi-service fleet).
            Click any node to jump straight to videos and docs, or save your personal learning plan below.
          </p>
        </div>

        <div class="lt-stats-card">
          <div class="lt-stat-row">
            <div>
              <div class="lt-stat-label">Overall Mastery</div>
              <div class="lt-stat-val">{{ stats().learned }} / {{ stats().total }} <span>({{ stats().overallPercent }}%)</span></div>
            </div>
            <div>
              <div class="lt-stat-label">Active Goal Progress</div>
              <div class="lt-stat-val" [style.color]="activeGoal().accentColor">
                {{ stats().goalDone }} / {{ stats().goalTotal }} <span>({{ stats().goalPercent }}%)</span>
              </div>
            </div>
          </div>
          <div class="lt-progress-track">
            <div class="lt-progress-fill" [style.width.%]="stats().overallPercent"></div>
          </div>
          <div class="lt-chip-counts">
            <span class="st-pill st-learned">Learned: {{ stats().learned }}</span>
            <span class="st-pill st-progress">In Progress: {{ stats().inProgress }}</span>
            <span class="st-pill st-planned">Planned: {{ stats().planned }}</span>
          </div>
        </div>
      </header>

      <!-- Architectural Goal Presets + Persistence Controls -->
      <section class="lt-goals-bar">
        <div class="lt-goals-top">
          <div>
            <h2>1. Pick Your Target Architecture (or Explore Freely)</h2>
            <p class="lt-sub">{{ activeGoal().description }}</p>
          </div>
          <div class="lt-actions">
            <button type="button" class="lt-primary-cta" (click)="planActiveGoal()">
              <i class="pi pi-bookmark"></i> Add Goal Path to My Plan
            </button>
            <button pButton type="button" size="small" severity="secondary" [outlined]="true" class="gap-2" (click)="exportPath()">
              <i class="pi pi-download"></i> Export JSON
            </button>
            <label class="lt-import-btn" title="Import saved learning path JSON">
              <i class="pi pi-upload"></i> Import JSON
              <input type="file" accept="application/json" (change)="onImportFile($event)" hidden />
            </label>
            <button pButton type="button" size="small" severity="danger" [text]="true" class="gap-2" (click)="resetPath()">
              <i class="pi pi-refresh"></i> Reset
            </button>
          </div>
        </div>

        <div class="lt-preset-list">
          @for (preset of goalPresets; track preset.id) {
            <button
              type="button"
              class="lt-preset-btn"
              [class.active]="activeGoalId() === preset.id"
              [style.--preset-accent]="preset.accentColor"
              (click)="selectGoal(preset.id)"
            >
              <span class="lt-preset-name">{{ preset.label }}</span>
              <span class="lt-preset-tag">{{ preset.tagline }}</span>
            </button>
          }
        </div>

        <div class="lt-goal-note-row">
          <label for="personal-goal-input">My Goal Note (auto-saved in browser):</label>
          <input
            id="personal-goal-input"
            type="text"
            class="lt-text-input"
            placeholder="e.g., Ship Local Event Store for Orders API by sprint 14..."
            [ngModel]="goalStatement()"
            (ngModelChange)="onGoalStatementChange($event)"
          />
          @if (feedbackMessage()) {
            <span class="lt-feedback">{{ feedbackMessage() }}</span>
          }
        </div>

        <div class="lt-goal-note-row lt-ask-row">
          <label for="main-question-input">Ask a Question (GitHub Q&amp;A):</label>
          <input
            id="main-question-input"
            type="text"
            class="lt-text-input"
            placeholder="Ask a general question about the Whizbang learning path or which tier fits your app..."
            [ngModel]="generalQuestion()"
            (ngModelChange)="generalQuestion.set($event)"
          />
          <a
            [href]="buildGeneralDiscussionUrl()"
            target="_blank"
            rel="noopener"
            class="lt-gh-ask-btn no-underline"
          >
            <i class="pi pi-github"></i>
            Post to GitHub Q&amp;A
          </a>
        </div>
      </section>

      <!-- Tree Legend + Filter -->
      <section class="lt-legend-bar">
        <div class="lt-tier-pills">
          <button type="button" class="tier-filter-btn" [class.active]="tierFilter() === 'all'" (click)="tierFilter.set('all')">
            All Tiers ({{ allNodes.length }})
          </button>
          @for (tier of tierList; track tier.id) {
            <button
              type="button"
              class="tier-filter-btn"
              [class.active]="tierFilter() === tier.id"
              [style.--tier-color]="tier.color"
              (click)="tierFilter.set(tier.id)"
            >
              <span class="tier-dot" [style.background]="tier.color"></span>
              {{ tier.label }}
            </button>
          }
        </div>
        <div class="lt-legend-hint">
          <span><i class="pi pi-circle-fill" style="color:#10b981;font-size:10px;"></i> Green = safe stop</span>
          <span>Click node for details &bull; Click <i class="pi pi-play-circle"></i> to watch</span>
          @if (featuredVideos.startHere; as startVid) {
          <button type="button" class="tier-filter-btn" (click)="openFeaturedVideo(startVid)">
            <i class="pi pi-play"></i> What is Whizbang?
          </button>
          }
          @if (featuredVideos.seriesMap; as mapVid) {
          <button type="button" class="tier-filter-btn" (click)="openFeaturedVideo(mapVid)">
            <i class="pi pi-play"></i> Ep 00 Map
          </button>
          }
          @if (!inspectorOpen()) {
            <button type="button" class="tier-filter-btn lt-show-details-btn" (click)="inspectorOpen.set(true)">
              <i class="pi pi-info-circle"></i> Show Details
            </button>
          }
          <button type="button" class="tier-filter-btn" (click)="toggleTraceStyle()" title="Switch between smooth Bézier curves and orthogonal PCB traces">
            <i class="pi pi-share-alt"></i>
            Traces: {{ traceStyle() === 'smooth' ? 'Smooth' : 'Orthogonal' }}
          </button>
          <button type="button" class="tier-filter-btn" (click)="toggleFitMode()">
            <i [class]="fitToContainer() ? 'pi pi-search-plus' : 'pi pi-arrows-alt'"></i>
            {{ fitToContainer() ? 'Zoom 100%' : 'Fit All Columns' }}
          </button>
        </div>
      </section>

      <!-- Interactive Tech Tree Canvas -->
      <section class="lt-graph-shell" #graphShell>
        <div class="lt-scale-wrap" [style.width.px]="scaledWidth()" [style.height.px]="scaledHeight()">
          <div
            class="lt-graph-canvas"
            [style.width.px]="canvasWidth"
            [style.height.px]="canvasHeight"
            [style.transform]="'scale(' + canvasScale() + ')'"
          >
            <div class="lt-col-headers">
              @for (hdr of colHeaders; track hdr.col) {
                <span [style.left.px]="hdr.x" [style.width.px]="cardW">{{ hdr.label }}</span>
              }
            </div>

          <svg class="lt-wires-svg" [attr.width]="canvasWidth" [attr.height]="canvasHeight" [attr.viewBox]="'0 0 ' + canvasWidth + ' ' + canvasHeight">
            <defs>
              <marker id="arr-tree-0" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="10" refX="10" refY="5" orient="auto"><path d="M0,1 L10,5 L0,9 z" fill="#18D3ED"/></marker>
              <marker id="arr-tree-1" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="10" refX="10" refY="5" orient="auto"><path d="M0,1 L10,5 L0,9 z" fill="#10b981"/></marker>
              <marker id="arr-tree-2" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="10" refX="10" refY="5" orient="auto"><path d="M0,1 L10,5 L0,9 z" fill="#F8AF12"/></marker>
              <marker id="arr-tree-3" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="10" refX="10" refY="5" orient="auto"><path d="M0,1 L10,5 L0,9 z" fill="#FB32A2"/></marker>
              <marker id="arr-hover" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="10" refX="10" refY="5" orient="auto"><path d="M0,1 L10,5 L0,9 z" fill="#ffffff"/></marker>
            </defs>

            @for (edge of wireEdges(); track edge.id) {
              <path
                [attr.d]="edge.path"
                fill="none"
                [attr.stroke]="edge.hovered ? '#ffffff' : edge.color"
                [attr.stroke-width]="edge.hovered ? 3.3 : (edge.highlighted ? 3.1 : (edge.inGoal ? 2.9 : 1.6))"
                [attr.stroke-opacity]="edge.hovered ? 0.98 : (edge.highlighted ? 0.94 : (edge.inGoal ? 0.88 : 0.22))"
                [attr.stroke-dasharray]="(edge.hovered || edge.highlighted || edge.inGoal) ? 'none' : '5 4'"
                [attr.marker-end]="'url(#' + (edge.hovered ? 'arr-hover' : edge.markerId) + ')'"
              />
            }
          </svg>

          @for (item of positionedNodes; track item.node.id) {
            <article
              class="lt-node-card"
              [class.selected]="selectedId() === item.node.id"
              [class.upstream]="upstreamIds().has(item.node.id)"
              [class.hovered-node]="hoveredId() === item.node.id"
              [class.hover-path]="hoverUpstreamIds().has(item.node.id) || hoverDownstreamIds().has(item.node.id)"
              [class.in-goal]="activeGoalClosure().has(item.node.id)"
              [class.dimmed]="isNodeDimmed(item.node)"
              [class.status-learned]="getStatus(item.node.id) === 'learned'"
              [class.status-progress]="getStatus(item.node.id) === 'in-progress'"
              [class.status-planned]="getStatus(item.node.id) === 'planned'"
              [style.left.px]="item.x"
              [style.top.px]="item.y"
              [style.width.px]="cardW"
              [style.height.px]="cardH"
              [style.--node-accent]="getTierColor(item.node.tree)"
              (mouseenter)="hoveredId.set(item.node.id)"
              (mouseleave)="hoveredId.set(null)"
              (click)="selectAndInspect(item.node.id)"
            >
              <div class="lt-card-top">
                <span class="lt-code-badge" [style.color]="getTierColor(item.node.tree)">{{ item.node.code }}</span>
                <button
                  type="button"
                  class="lt-status-btn"
                  [attr.data-status]="getStatus(item.node.id)"
                  (click)="cycleNodeStatus(item.node.id, $event)"
                  title="Click to cycle status (Not Started -> Planned -> In Progress -> Learned)"
                >
                  {{ formatStatus(getStatus(item.node.id)) }}
                </button>
              </div>

              <h3 class="lt-card-title">{{ item.node.shortTitle }}</h3>

              <div class="lt-card-footer">
                @if (item.node.stoppingPointLabel) {
                  <span class="lt-stop-badge" [title]="item.node.stoppingPointLabel">{{ item.node.stoppingPointLabel }}</span>
                } @else if (item.node.isEntryRoot) {
                  <span class="lt-root-badge">Starting Point</span>
                } @else {
                  <span class="lt-series-mini">{{ item.node.seriesLabel }}</span>
                }
                @if (item.node.videoStatus === 'Available' && item.node.videos?.length) {
                  <button
                    type="button"
                    class="lt-video-dot-btn"
                    title="Watch companion video right here"
                    aria-label="Watch companion video"
                    (click)="openNodeVideoTheater(item.node, $event)"
                  >
                    <i class="pi pi-play-circle"></i>
                  </button>
                }
              </div>
            </article>
          }
          </div>
        </div>
      </section>

      <!-- Slide-Out Side Inspector Drawer (reusable across Learning Tree & Docs) -->
      <wb-topic-details-drawer
        [node]="selectedNode()"
        [open]="inspectorOpen()"
        (openChange)="inspectorOpen.set($event)"
        [pinned]="inspectorPinned()"
        (pinnedChange)="inspectorPinned.set($event)"
        [showTheaterButton]="true"
        (selectNode)="selectAndInspect($event)"
        (openTheater)="openNodeVideoTheater($event)"
      />

      <!-- Theater Video Modal -->
      @if (theaterSession(); as theater) {
        <div class="lt-theater-backdrop" (click)="onTheaterBackdropClick()" role="dialog" aria-modal="true" aria-label="Course Video Player">
          <div class="lt-theater-modal" (click)="$event.stopPropagation()">
            <div class="lt-theater-head">
              <div>
                <div class="lt-theater-kicker">
                  {{ theater.node ? (theater.node.code + ' · ' + theater.node.treeLabel) : 'Whizbang Curriculum Video' }}
                </div>
                <h3>{{ theater.video.episode }}: {{ theater.video.title }}</h3>
              </div>
              <div class="lt-drawer-actions">
                @if (theater.videos.length > 1) {
                  <div class="lt-ep-tabs">
                    @for (v of theater.videos; track v.videoId) {
                      <button
                        type="button"
                        class="lt-ep-tab"
                        [class.active]="theater.video.videoId === v.videoId"
                        (click)="switchTheaterVideo(v)"
                      >
                        {{ v.episode }}
                      </button>
                    }
                  </div>
                }
                <button
                  type="button"
                  class="lt-drawer-close"
                  [class.lt-close-pulse]="theaterClosePrompt()"
                  (click)="closeTheater()"
                  aria-label="Close video player"
                  title="Close (Esc)"
                >
                  <i class="pi pi-times"></i>
                </button>
              </div>
            </div>

            <wb-video
              [id]="theater.video.videoId"
              [title]="theater.video.title"
              [track]="theater.video.episode"
              [playlistId]="theater.video.playlistId ?? ''"
              variant="compact"
              [completed]="theater.node ? (getStatus(theater.node.id) === 'learned' || pathService.isVideoWatched(theater.video.videoId)) : pathService.isVideoWatched(theater.video.videoId)"
              [progressPct]="pathService.getVideoProgressPct(theater.video.videoId)"
              [allowManualToggle]="true"
              [showWatchHint]="true"
              (progressChanged)="onVideoProgress($event, theater.node?.id)"
              (completedChanged)="onVideoCompletedToggle(theater.video.videoId, $event, theater.node?.id)"
            />

            @if (pathService.isVideoWatched(theater.video.videoId) || theaterClosePrompt()) {
              <div class="lt-theater-offer">
                <span>
                  @if (pathService.isVideoWatched(theater.video.videoId)) {
                    <i class="pi pi-check-circle" style="color:#10b981;"></i>
                    Marked watched{{ theater.node ? ' &amp; Learned' : '' }}. Ready to return to the tree?
                  } @else {
                    <i class="pi pi-info-circle" style="color:#38bdf8;"></i>
                    Still watching? Video stays open until you click Close (or press Esc).
                  }
                </span>
                <button type="button" class="lt-primary-cta" (click)="closeTheater()">
                  <i class="pi pi-times"></i> Close Video
                </button>
              </div>
            }

            <div class="lt-theater-foot">
              @if (theater.node; as tNode) {
                <div class="lt-status-picker">
                  @for (opt of statusOptions; track opt.value) {
                    <button
                      type="button"
                      class="lt-pick-btn"
                      [class.active]="getStatus(tNode.id) === opt.value"
                      (click)="setNodeStatus(tNode.id, opt.value)"
                    >
                      {{ opt.label }}
                    </button>
                  }
                </div>
              } @else {
                <span></span>
              }
              <div class="lt-drawer-actions">
                @if (theater.node; as tNode) {
                  <a [routerLink]="tNode.primaryRoute" (click)="closeTheater()" class="lt-secondary-cta no-underline">
                    <i class="pi pi-book"></i> Open Written Guide
                  </a>
                }
                <button type="button" class="lt-secondary-cta" [class.lt-close-pulse]="theaterClosePrompt()" (click)="closeTheater()">
                  <i class="pi pi-times"></i> Close Player
                </button>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .lt-page {
      max-width: 1820px;
      margin: 0 auto;
      padding: 1.5rem 1.25rem 3rem;
      color: var(--wb-text-primary);
    }

    .lt-header {
      display: grid;
      grid-template-columns: 1.35fr 0.9fr;
      gap: 1.25rem;
      align-items: start;
      margin-bottom: 1.25rem;
    }

    .lt-eyebrow {
      font-size: 0.78rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #f97316;
      margin-bottom: 0.35rem;
    }

    .lt-header h1 {
      margin: 0 0 0.5rem;
      font-size: 2rem;
      font-weight: 800;
      letter-spacing: -0.02em;
    }

    .lt-lead {
      margin: 0;
      color: var(--wb-text-secondary);
      line-height: 1.55;
      font-size: 0.96rem;
    }

    .lt-stats-card, .lt-goals-bar, .lt-inspector {
      background: var(--wb-surface-card);
      border: 1px solid var(--wb-surface-border);
      border-radius: 14px;
      padding: 1rem 1.15rem;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.05);
    }

    .lt-stat-row {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: 0.6rem;
    }

    .lt-stat-label {
      font-size: 0.75rem;
      color: var(--wb-text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      font-weight: 600;
    }

    .lt-stat-val {
      font-size: 1.25rem;
      font-weight: 800;
    }

    .lt-stat-val span {
      font-size: 0.85rem;
      font-weight: 600;
      opacity: 0.8;
    }

    .lt-progress-track {
      height: 8px;
      border-radius: 999px;
      background: var(--wb-surface-border);
      overflow: hidden;
      margin-bottom: 0.65rem;
    }

    .lt-progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #18D3ED, #10b981);
      transition: width 0.25s ease;
    }

    .lt-chip-counts {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .st-pill {
      font-size: 0.74rem;
      font-weight: 700;
      padding: 0.2rem 0.55rem;
      border-radius: 999px;
    }
    .st-learned { background: rgba(16, 185, 129, 0.14); color: #059669; }
    .st-progress { background: rgba(24, 211, 237, 0.15); color: #0284c7; }
    .st-planned { background: rgba(248, 175, 18, 0.16); color: #d97706; }

    .lt-goals-bar {
      margin-bottom: 1rem;
    }

    .lt-goals-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      flex-wrap: wrap;
      margin-bottom: 0.75rem;
    }

    .lt-goals-top h2 {
      margin: 0 0 0.2rem;
      font-size: 1.05rem;
      font-weight: 700;
    }

    .lt-sub {
      margin: 0;
      font-size: 0.86rem;
      color: var(--wb-text-secondary);
    }

    .lt-actions {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      flex-wrap: wrap;
    }

    .lt-import-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.4rem 0.72rem;
      font-size: 0.82rem;
      font-weight: 600;
      border-radius: 8px;
      border: 1px solid var(--wb-surface-border);
      cursor: pointer;
      color: var(--wb-text-primary);
      background: var(--wb-surface-section);
    }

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
      transition: filter 0.15s ease;
    }
    .lt-primary-cta:hover { filter: brightness(1.08); }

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

    .lt-preset-list {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 0.6rem;
      margin-bottom: 0.85rem;
    }

    .lt-preset-btn {
      text-align: left;
      padding: 0.65rem 0.8rem;
      border-radius: 10px;
      border: 1px solid var(--wb-surface-border);
      background: var(--wb-surface-section);
      color: var(--wb-text-primary);
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
      transition: border-color 0.15s ease, transform 0.15s ease;
    }

    .lt-preset-btn.active {
      border-color: var(--preset-accent, #18D3ED);
      box-shadow: 0 0 0 1px var(--preset-accent, #18D3ED);
      background: var(--wb-surface-card);
    }

    .lt-preset-name { font-size: 0.88rem; font-weight: 700; }
    .lt-preset-tag { font-size: 0.75rem; color: var(--wb-text-secondary); }

    .lt-goal-note-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex-wrap: wrap;
      font-size: 0.84rem;
    }

    .lt-ask-row {
      margin-top: 0.55rem;
      padding-top: 0.55rem;
      border-top: 1px dashed var(--wb-surface-border);
    }

    .lt-text-input, .lt-textarea {
      flex: 1;
      min-width: 240px;
      padding: 0.45rem 0.7rem;
      border-radius: 8px;
      border: 1px solid var(--wb-surface-border);
      background: var(--wb-surface-ground);
      color: var(--wb-text-primary);
      font-family: inherit;
      font-size: 0.86rem;
    }

    .lt-textarea { width: 100%; resize: vertical; }

    .lt-feedback {
      font-size: 0.8rem;
      font-weight: 600;
      color: #10b981;
    }

    .lt-legend-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-bottom: 0.75rem;
    }

    .lt-tier-pills { display: flex; gap: 0.45rem; flex-wrap: wrap; }
    .tier-filter-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.35rem 0.72rem;
      border-radius: 999px;
      border: 1px solid var(--wb-surface-border);
      background: var(--wb-surface-card);
      color: var(--wb-text-primary);
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
    }
    .tier-filter-btn.active {
      border-color: var(--tier-color, #2563eb);
      box-shadow: 0 0 0 1px var(--tier-color, #2563eb);
    }
    .tier-dot { width: 9px; height: 9px; border-radius: 50%; display: inline-block; }

    .lt-legend-hint {
      display: flex;
      gap: 1rem;
      font-size: 0.8rem;
      color: var(--wb-text-secondary);
      flex-wrap: wrap;
    }

    .lt-graph-shell {
      border-radius: 16px;
      border: 1px solid #334155;
      background:
        radial-gradient(circle at 12% 18%, rgba(24, 211, 237, 0.10), transparent 44%),
        radial-gradient(circle at 86% 82%, rgba(251, 50, 162, 0.10), transparent 44%),
        linear-gradient(rgba(51, 65, 85, 0.22) 1px, transparent 1px),
        linear-gradient(90deg, rgba(51, 65, 85, 0.22) 1px, transparent 1px),
        #0b1120;
      background-size: 100% 100%, 100% 100%, 40px 40px, 40px 40px, 100% 100%;
      overflow: auto;
      max-height: min(78vh, 860px);
      scrollbar-gutter: stable;
      padding: 0.5rem;
      margin-bottom: 1.25rem;
      box-shadow: inset 0 2px 14px rgba(0, 0, 0, 0.4);
    }
    @supports (-moz-appearance: none) {
      .lt-graph-shell {
        scrollbar-width: auto;
        scrollbar-color: #64748b #0f172a;
      }
    }
    .lt-graph-shell::-webkit-scrollbar {
      width: 12px;
      height: 12px;
    }
    .lt-graph-shell::-webkit-scrollbar-track {
      background: #0f172a;
      border-radius: 999px;
    }
    .lt-graph-shell::-webkit-scrollbar-thumb {
      background: #64748b;
      border-radius: 999px;
      border: 2px solid #0f172a;
    }
    .lt-graph-shell::-webkit-scrollbar-thumb:hover {
      background: #64748b;
    }
    .lt-graph-shell::-webkit-scrollbar-corner {
      background: #0f172a;
    }

    .lt-scale-wrap {
      position: relative;
      overflow: hidden;
    }

    .lt-graph-canvas {
      position: relative;
      color: #f1f5f9;
      transform-origin: top left;
    }

    .lt-col-headers {
      position: absolute;
      inset: 10px 0 auto 0;
      height: 22px;
      pointer-events: none;
    }
    .lt-col-headers span {
      position: absolute;
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #94a3b8;
      text-align: center;
    }

    .lt-wires-svg {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }

    .lt-node-card {
      position: absolute;
      border-radius: 12px;
      padding: 0.55rem 0.7rem;
      background: #162033;
      border: 1.5px solid #334155;
      color: #f8fafc;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      cursor: pointer;
      transition: transform 0.14s ease, border-color 0.14s ease, opacity 0.14s ease, box-shadow 0.14s ease;
    }
    .lt-node-card:hover { transform: translateY(-2px); }
    .lt-node-card.in-goal {
      border-color: color-mix(in srgb, var(--node-accent) 82%, #334155);
      box-shadow: 0 0 0 1px color-mix(in srgb, var(--node-accent) 35%, transparent), 0 6px 18px rgba(0, 0, 0, 0.28);
    }
    .lt-node-card.selected {
      border-color: var(--node-accent);
      box-shadow: 0 0 0 2px var(--node-accent), 0 10px 24px rgba(0, 0, 0, 0.45);
      background: #1e293b;
    }
    .lt-node-card.upstream { border-color: #38bdf8; }
    .lt-node-card.hover-path {
      border-color: rgba(255, 255, 255, 0.92);
      box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.72), 0 0 16px rgba(255, 255, 255, 0.16);
    }
    .lt-node-card.hovered-node {
      border-color: #ffffff;
      box-shadow: 0 0 0 2px #ffffff, 0 0 22px rgba(255, 255, 255, 0.34);
    }
    .lt-node-card.dimmed { opacity: 0.25; }
    .lt-node-card.status-learned { background: linear-gradient(145deg, #132c2a, #162033); }
    .lt-node-card.status-progress { background: linear-gradient(145deg, #162b42, #162033); }
    .lt-node-card.status-planned { border-style: dashed; }

    .lt-card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.35rem;
    }

    .lt-code-badge {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.68rem;
      font-weight: 800;
    }

    .lt-status-btn {
      border: 1px solid #475569;
      border-radius: 999px;
      padding: 0.12rem 0.45rem;
      font-size: 0.65rem;
      font-weight: 700;
      cursor: pointer;
      color: #cbd5e1;
      background: rgba(15, 23, 42, 0.78);
    }
    .lt-status-btn[data-status="learned"] { border-color: #10b981; color: #34d399; background: rgba(16, 185, 129, 0.18); }
    .lt-status-btn[data-status="in-progress"] { border-color: #18D3ED; color: #38bdf8; background: rgba(24, 211, 237, 0.16); }
    .lt-status-btn[data-status="planned"] { border-color: #F8AF12; color: #fbbf24; background: rgba(248, 175, 18, 0.16); }

    .lt-card-title {
      margin: 0;
      font-size: 0.87rem;
      font-weight: 700;
      line-height: 1.24;
      color: #f8fafc;
    }

    .lt-card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.3rem;
    }

    .lt-stop-badge {
      font-size: 0.64rem;
      font-weight: 700;
      padding: 0.12rem 0.42rem;
      border-radius: 5px;
      background: rgba(16, 185, 129, 0.18);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.45);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .lt-root-badge {
      font-size: 0.64rem;
      font-weight: 700;
      padding: 0.12rem 0.42rem;
      border-radius: 5px;
      background: rgba(24, 211, 237, 0.15);
      color: #38bdf8;
      border: 1px solid rgba(24, 211, 237, 0.4);
    }

    .lt-series-mini { font-size: 0.67rem; color: #94a3b8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .lt-video-dot { color: #34d399; font-size: 0.85rem; }

    .lt-inspector {
      border-top: 4px solid var(--inspect-accent, #18D3ED);
    }

    .lt-inspector-drawer {
      position: fixed;
      top: 72px;
      right: 16px;
      bottom: 16px;
      width: min(490px, calc(100vw - 32px));
      z-index: 1200;
      overflow-y: auto;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.52), 0 0 0 1px rgba(148, 163, 184, 0.18);
      animation: ltDrawerIn 0.18s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes ltDrawerIn {
      from { opacity: 0; transform: translateX(22px); }
      to { opacity: 1; transform: translateX(0); }
    }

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
      transition: border-color 0.14s ease, color 0.14s ease, background 0.14s ease;
    }
    .lt-drawer-pin:hover {
      border-color: var(--inspect-accent, #18D3ED);
      color: var(--wb-text-primary);
    }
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
    .lt-drawer-close:hover {
      border-color: var(--inspect-accent, #18D3ED);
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

    .lt-insp-header h2 { margin: 0 0 0.35rem; font-size: 1.25rem; font-weight: 800; line-height: 1.25; }
    .lt-insp-summary { margin: 0; color: var(--wb-text-secondary); max-width: 780px; line-height: 1.5; font-size: 0.9rem; }

    .lt-insp-cta { display: flex; gap: 0.5rem; flex-wrap: wrap; }

    .lt-insp-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.25rem;
    }
    .lt-insp-grid.lt-insp-stack {
      grid-template-columns: 1fr;
      gap: 1rem;
    }

    .lt-insp-box h3 {
      margin: 0 0 0.45rem;
      font-size: 0.88rem;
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

    .lt-status-picker {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.4rem;
      margin-bottom: 0.75rem;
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

    .lt-notes-label { display: block; font-size: 0.78rem; font-weight: 700; margin-bottom: 0.25rem; color: var(--wb-text-secondary); }

    .lt-question-box {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .lt-question-actions {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      flex-wrap: wrap;
    }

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
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .lt-gh-ask-btn:hover {
      border-color: var(--inspect-accent, #18D3ED);
      background: #1e293b;
    }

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

    .lt-video-dot-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      border-radius: 999px;
      border: 1px solid rgba(16, 185, 129, 0.45);
      background: rgba(16, 185, 129, 0.16);
      color: #34d399;
      font-size: 0.9rem;
      cursor: pointer;
      transition: transform 0.12s ease, background 0.12s ease;
    }
    .lt-video-dot-btn:hover {
      transform: scale(1.12);
      background: rgba(16, 185, 129, 0.3);
      color: #ffffff;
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
    .lt-progress-head h3 {
      margin: 0;
    }

    .lt-ep-tabs {
      display: inline-flex;
      gap: 0.35rem;
      flex-wrap: wrap;
    }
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

    .lt-theater-backdrop {
      position: fixed;
      inset: 0;
      z-index: 10050;
      background: rgba(2, 6, 23, 0.8);
      backdrop-filter: blur(8px);
      display: grid;
      place-items: center;
      padding: 1.25rem;
    }
    .lt-theater-modal {
      width: min(860px, 100%);
      max-height: calc(100vh - 2.5rem);
      overflow-y: auto;
      background: var(--wb-surface-card);
      border: 1px solid var(--wb-surface-border);
      border-radius: 16px;
      padding: 1rem 1.15rem;
      box-shadow: 0 28px 80px rgba(0, 0, 0, 0.65);
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }
    .lt-theater-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 0.75rem;
    }
    .lt-theater-kicker {
      font-size: 0.74rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--wb-text-secondary);
      margin-bottom: 0.2rem;
    }
    .lt-theater-head h3 {
      margin: 0;
      font-size: 1.15rem;
      font-weight: 800;
    }
    .lt-theater-foot {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.75rem;
    }
    .lt-theater-offer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.75rem;
      padding: 0.65rem 0.9rem;
      border-radius: 10px;
      border: 1px solid rgba(56, 189, 248, 0.35);
      background: rgba(15, 23, 42, 0.65);
      color: #e2e8f0;
      font-size: 0.84rem;
    }
    .lt-theater-offer span {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
    }
    .lt-close-pulse {
      border-color: #38bdf8 !important;
      box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.45);
    }

    @media (max-width: 1024px) {
      .lt-header { grid-template-columns: 1fr; }
      .lt-insp-grid { grid-template-columns: 1fr; }
    }
  `],
})
export class LearningTreePage implements AfterViewInit, OnDestroy {
  readonly pathService = inject(LearningPathService);

  @ViewChild('graphShell') private graphShellRef?: ElementRef<HTMLElement>;
  private resizeObserver?: ResizeObserver;

  readonly allNodes = TECH_TREE_NODES;
  readonly goalPresets = LEARNING_GOAL_PRESETS;
  readonly tierList = Object.values(TREE_TIERS);
  readonly featuredVideos = WHIZBANG_FEATURED_VIDEOS;

  private readonly maxCol = Math.max(4, ...TECH_TREE_NODES.map(n => n.col));
  private readonly maxRow = Math.max(3, ...TECH_TREE_NODES.map(n => n.row));

  readonly cardW = CARD_W;
  readonly cardH = CARD_H;
  readonly canvasWidth = PAD_X * 2 + this.maxCol * COL_STEP + CARD_W;
  readonly canvasHeight = PAD_Y + this.maxRow * ROW_STEP + CARD_H + 36;

  readonly colHeaders = COL_HEADERS.map((label, col) => ({ col, label, x: PAD_X + col * COL_STEP }));

  readonly fitToContainer = signal<boolean>(true);
  readonly traceStyle = signal<'smooth' | 'orthogonal'>('smooth');
  readonly shellInnerWidth = signal<number>(1724);
  readonly canvasScale = computed(() => {
    if (!this.fitToContainer()) return 1;
    const avail = Math.max(320, this.shellInnerWidth());
    return Math.max(0.68, Math.min(1, avail / this.canvasWidth));
  });
  readonly scaledWidth = computed(() => Math.round(this.canvasWidth * this.canvasScale()));
  readonly scaledHeight = computed(() => Math.round(this.canvasHeight * this.canvasScale()));

  ngAfterViewInit(): void {
    const el = this.graphShellRef?.nativeElement;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const update = () => this.shellInnerWidth.set(Math.max(320, el.clientWidth - 20));
    update();
    this.resizeObserver = new ResizeObserver(update);
    this.resizeObserver.observe(el);
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
  }

  toggleFitMode(): void {
    this.fitToContainer.update(v => !v);
  }

  toggleTraceStyle(): void {
    this.traceStyle.update(v => (v === 'smooth' ? 'orthogonal' : 'smooth'));
  }

  readonly selectedId = signal<string>('mediator-uow');
  readonly hoveredId = signal<string | null>(null);
  readonly inspectorOpen = signal<boolean>(false);
  readonly inspectorPinned = signal<boolean>(false);
  readonly tierFilter = signal<'all' | TechTreeNode['tree']>('all');
  readonly feedbackMessage = signal<string>('');
  readonly generalQuestion = signal<string>('');
  private readonly questionDrafts = signal<Record<string, string>>({});
  private readonly drawerVideoByNode = signal<Record<string, string>>({});
  readonly theaterSession = signal<{
    node: TechTreeNode | null;
    videos: TechTreeVideoRef[];
    video: TechTreeVideoRef;
  } | null>(null);
  readonly theaterClosePrompt = signal<boolean>(false);

  readonly activeDrawerVideo = computed<TechTreeVideoRef | null>(() => {
    const node = this.selectedNode();
    const list = node?.videos;
    if (!node || !list || list.length === 0) return null;
    const chosenId = this.drawerVideoByNode()[node.id];
    return list.find(v => v.videoId === chosenId) ?? list[0];
  });

  selectDrawerVideo(nodeId: string, videoId: string): void {
    this.drawerVideoByNode.update(cur => ({ ...cur, [nodeId]: videoId }));
  }

  openFeaturedVideo(video: TechTreeVideoRef): void {
    this.theaterClosePrompt.set(false);
    this.theaterSession.set({ node: null, videos: [video], video });
  }

  openNodeVideoTheater(node: TechTreeNode, event?: Event): void {
    event?.stopPropagation();
    this.selectedId.set(node.id);
    const list = node.videos ?? [];
    if (list.length === 0) {
      this.inspectorOpen.set(true);
      return;
    }
    const chosenId = this.drawerVideoByNode()[node.id];
    const video = list.find(v => v.videoId === chosenId) ?? list[0];
    this.theaterClosePrompt.set(false);
    this.theaterSession.set({ node, videos: list, video });
  }

  switchTheaterVideo(video: TechTreeVideoRef): void {
    this.theaterClosePrompt.set(false);
    this.theaterSession.update(cur => (cur ? { ...cur, video } : null));
    const tNode = this.theaterSession()?.node;
    if (tNode) {
      this.selectDrawerVideo(tNode.id, video.videoId);
    }
  }

  onTheaterBackdropClick(): void {
    this.theaterClosePrompt.set(true);
  }

  closeTheater(): void {
    this.theaterClosePrompt.set(false);
    this.theaterSession.set(null);
  }

  onVideoProgress(update: VideoProgressUpdate, nodeId?: string): void {
    this.pathService.recordVideoProgress(update.videoId, update.progressPct, update.completed, nodeId);
  }

  onVideoCompletedToggle(videoId: string, completed: boolean, nodeId?: string): void {
    this.pathService.setVideoWatched(videoId, completed, nodeId);
    if (completed) {
      this.flash('Marked completed! (Click again or change status to revert to Planned.)');
    } else {
      this.flash('Updated status back to Planned.');
    }
  }

  toggleNodeComplete(nodeId: string): void {
    const next: LearningNodeStatus = this.getStatus(nodeId) === 'learned' ? 'planned' : 'learned';
    this.setNodeStatus(nodeId, next);
  }

  toggleInspectorPin(): void {
    this.inspectorPinned.update(v => !v);
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.theaterSession()) {
      this.closeTheater();
    }
  }

  selectAndInspect(nodeId: string): void {
    this.selectedId.set(nodeId);
    this.inspectorOpen.set(true);
  }

  readonly statusOptions: { value: LearningNodeStatus; label: string }[] = [
    { value: 'not-started', label: 'Not Started' },
    { value: 'planned', label: 'In My Plan' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'learned', label: 'Learned' },
  ];

  readonly positionedNodes: PositionedNode[] = TECH_TREE_NODES.map(node => ({
    node,
    x: PAD_X + node.col * COL_STEP,
    y: PAD_Y + node.row * ROW_STEP,
  }));

  private readonly posById = new Map(this.positionedNodes.map(p => [p.node.id, p]));
  private readonly nodeById = new Map(TECH_TREE_NODES.map(n => [n.id, n]));

  readonly activeGoalId = this.pathService.activeGoalId;
  readonly activeGoal = this.pathService.activeGoalPreset;
  readonly activeGoalClosure = this.pathService.activeGoalClosure;
  readonly goalStatement = this.pathService.goalStatement;
  readonly stats = this.pathService.stats;

  private getUpstreamClosure(id: string): Set<string> {
    const closure = computePrerequisiteClosure([id]);
    closure.delete(id);
    return closure;
  }

  private getDownstreamClosure(id: string): Set<string> {
    const result = new Set<string>();
    const queue = [id];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      for (const n of TECH_TREE_NODES) {
        if (n.prerequisites.includes(cur) && !result.has(n.id)) {
          result.add(n.id);
          queue.push(n.id);
        }
      }
    }
    return result;
  }

  readonly selectedNode = computed(() => this.nodeById.get(this.selectedId()) ?? TECH_TREE_NODES[0]);

  readonly upstreamIds = computed(() => this.getUpstreamClosure(this.selectedId()));

  readonly hoverUpstreamIds = computed(() => {
    const h = this.hoveredId();
    return h ? this.getUpstreamClosure(h) : new Set<string>();
  });

  readonly hoverDownstreamIds = computed(() => {
    const h = this.hoveredId();
    return h ? this.getDownstreamClosure(h) : new Set<string>();
  });

  readonly selectedPrerequisites = computed(() => {
    const node = this.selectedNode();
    return node.prerequisites
      .map(id => this.nodeById.get(id))
      .filter((n): n is TechTreeNode => !!n);
  });

  readonly selectedUnlocks = computed(() => {
    const id = this.selectedId();
    return TECH_TREE_NODES.filter(n => n.prerequisites.includes(id));
  });

  readonly wireEdges = computed<WireEdge[]>(() => {
    const sel = this.selectedId();
    const up = this.upstreamIds();
    const hov = this.hoveredId();
    const hUp = this.hoverUpstreamIds();
    const hDown = this.hoverDownstreamIds();
    const goalSet = this.activeGoalClosure();
    const useSmooth = this.traceStyle() === 'smooth';

    const outgoingRightBySource = new Map<string, string[]>();
    for (const n of TECH_TREE_NODES) {
      const toPos = this.posById.get(n.id);
      if (!toPos) continue;
      for (const preId of n.prerequisites) {
        const fromPos = this.posById.get(preId);
        if (!fromPos || toPos.node.col <= fromPos.node.col) continue;
        const list = outgoingRightBySource.get(preId) ?? [];
        list.push(n.id);
        outgoingRightBySource.set(preId, list);
      }
    }

    // Build raw edge list sorted deterministically so column trunks and horizontal lanes never overlap.
    interface RawEdge {
      fromPos: PositionedNode;
      toPos: PositionedNode;
      kind: RoutedEdgeSpec['kind'];
      sy: number;
      ty: number;
    }

    const rawEdges: RawEdge[] = [];
    for (const target of TECH_TREE_NODES) {
      const toPos = this.posById.get(target.id);
      if (!toPos) continue;

      for (const preId of target.prerequisites) {
        const fromPos = this.posById.get(preId);
        if (!fromPos) continue;
        const colDelta = toPos.node.col - fromPos.node.col;
        const rowDelta = toPos.node.row - fromPos.node.row;

        let kind: RoutedEdgeSpec['kind'];
        if (colDelta === 0 && rowDelta === 1) kind = 'same-col-adj';
        else if (colDelta === 0) kind = 'same-col-jump';
        else if (colDelta > 1) kind = 'skip';
        else kind = 'forward';

        const outgoingRight = outgoingRightBySource.get(preId) ?? [target.id];
        const sSlot = Math.max(0, outgoingRight.indexOf(target.id));
        const sy = fromPos.y + CARD_H / 2 + (sSlot - (outgoingRight.length - 1) / 2) * 14;

        // Converge all left-edge entries onto the exact vertical midpoint so multiple arrowheads stack cleanly into one
        const ty = toPos.y + CARD_H / 2;

        rawEdges.push({ fromPos, toPos, kind, sy, ty });
      }
    }

    // Allocate unique vertical trunk x-positions inside each column gutter for colDelta >= 1 edges ONLY
    const gutterWidth = COL_STEP - CARD_W; // 124px
    const bySourceCol = new Map<number, RawEdge[]>();
    for (const re of rawEdges) {
      if (re.kind !== 'forward' && re.kind !== 'skip') continue;
      const list = bySourceCol.get(re.fromPos.node.col) ?? [];
      list.push(re);
      bySourceCol.set(re.fromPos.node.col, list);
    }

    const trunkXById = new Map<RawEdge, number>();
    for (const [, list] of bySourceCol) {
      list.sort((a, b) => (a.sy - b.sy) || (a.ty - b.ty));
      const n = list.length;
      const padLeft = 18;
      const padRight = 50; // keep [toX-50 .. toX] clear for left-drop turns + straight flat-back arrowheads
      const span = Math.max(24, gutterWidth - padLeft - padRight);
      list.forEach((re, idx) => {
        const x1 = re.fromPos.x + CARD_W;
        const frac = n === 1 ? 0.5 : idx / (n - 1);
        trunkXById.set(re, Math.round(x1 + padLeft + frac * span));
      });
    }

    // For skip-column wires (colDelta > 1), allocate unique horizontal lane Y and unique entry X before target card
    const gapY = (rowAbove: number) => PAD_Y + rowAbove * ROW_STEP + CARD_H + (ROW_STEP - CARD_H) / 2;
    const laneGroups = new Map<number, RawEdge[]>();
    const skipEdges = rawEdges.filter(re => re.kind === 'skip');
    for (const re of skipEdges) {
      const rMin = Math.min(re.fromPos.node.row, re.toPos.node.row);
      const rMax = Math.max(re.fromPos.node.row, re.toPos.node.row);
      let bandKey: number;
      if (rMax >= 3) bandKey = 3;
      else if (rMin === 0 && rMax === 0) bandKey = -1;
      else if (rMin === 0) bandKey = 0;
      else bandKey = 1;
      const arr = laneGroups.get(bandKey) ?? [];
      arr.push(re);
      laneGroups.set(bandKey, arr);
    }

    const laneYByEdge = new Map<RawEdge, number>();
    for (const [bandKey, arr] of laneGroups) {
      arr.sort((a, b) => (a.fromPos.node.col - b.fromPos.node.col) || (a.ty - b.ty));
      const base = bandKey === -1 ? PAD_Y - 14 : (bandKey === 3 ? gapY(2) : gapY(bandKey));
      const step = 10;
      arr.forEach((re, i) => {
        laneYByEdge.set(re, base + (i - (arr.length - 1) / 2) * step);
      });
    }

    // Allocate unique left-entry vertical drops for both skip and same-col-jump edges per target column
    const enterXByEdge = new Map<RawEdge, number>();
    const leftDropEdges = rawEdges.filter(re => re.kind === 'skip' || re.kind === 'same-col-jump');
    const byTargetCol = new Map<number, RawEdge[]>();
    for (const re of leftDropEdges) {
      const arr = byTargetCol.get(re.toPos.node.col) ?? [];
      arr.push(re);
      byTargetCol.set(re.toPos.node.col, arr);
    }
    for (const [, arr] of byTargetCol) {
      arr.sort((a, b) => (a.kind === 'same-col-jump' ? -1 : 1) - (b.kind === 'same-col-jump' ? -1 : 1) || (a.ty - b.ty));
      arr.forEach((re, i) => {
        enterXByEdge.set(re, Math.round(re.toPos.x - 30 - i * 10));
      });
    }

    return rawEdges.map(re => {
      const preId = re.fromPos.node.id;
      const target = re.toPos.node;
      const spec: RoutedEdgeSpec = {
        id: `${preId}->${target.id}`,
        fromPos: re.fromPos,
        toPos: re.toPos,
        targetTree: target.tree,
        kind: re.kind,
        sy: re.sy,
        ty: re.ty,
        xTrunk: trunkXById.get(re) ?? 0,
        yLane: re.kind === 'skip' ? (laneYByEdge.get(re) ?? null) : null,
        xEnter: enterXByEdge.get(re) ?? trunkXById.get(re) ?? 0,
      };
      const path = useSmooth ? buildSmoothTrackPath(spec) : buildOrthogonalTrackPath(spec);

      const touchesSelected =
        up.has(preId) && (up.has(target.id) || target.id === sel);

      const touchesHover =
        !!hov &&
        (target.id === hov ||
          preId === hov ||
          (hUp.has(preId) && hUp.has(target.id)) ||
          (hDown.has(preId) && hDown.has(target.id)));

      const inGoal = goalSet.has(target.id) && goalSet.has(preId);
      return {
        id: `${preId}->${target.id}`,
        fromId: preId,
        toId: target.id,
        path,
        color: TREE_TIERS[target.tree].color,
        markerId: `arr-${target.tree}`,
        highlighted: touchesSelected,
        hovered: touchesHover,
        inGoal,
      };
    }).sort((a, b) => {
      const rank = (e: WireEdge) => (e.hovered ? 3 : e.highlighted ? 2 : e.inGoal ? 1 : 0);
      return rank(a) - rank(b);
    });
  });

  getTierColor(tree: TechTreeNode['tree']): string {
    return TREE_TIERS[tree].color;
  }

  getStatus(nodeId: string): LearningNodeStatus {
    return this.pathService.getNodeStatus(nodeId);
  }

  getNote(nodeId: string): string {
    return this.pathService.getNodeNote(nodeId);
  }

  isNodeDimmed(node: TechTreeNode): boolean {
    const filter = this.tierFilter();
    return filter !== 'all' && node.tree !== filter;
  }

  formatStatus(status: LearningNodeStatus): string {
    switch (status) {
      case 'learned':
        return 'Learned';
      case 'in-progress':
        return 'In Progress';
      case 'planned':
        return 'Planned';
      default:
        return 'Start';
    }
  }

  cycleNodeStatus(nodeId: string, event: Event): void {
    event.stopPropagation();
    const order: LearningNodeStatus[] = ['not-started', 'planned', 'in-progress', 'learned'];
    const cur = this.getStatus(nodeId);
    const next = order[(order.indexOf(cur) + 1) % order.length];
    this.pathService.setNodeStatus(nodeId, next);
  }

  setNodeStatus(nodeId: string, status: LearningNodeStatus): void {
    this.pathService.setNodeStatus(nodeId, status);
  }

  setNodeNote(nodeId: string, note: string): void {
    this.pathService.setNodeNote(nodeId, note);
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

  buildGeneralDiscussionUrl(): string {
    const raw = this.generalQuestion().trim();
    const goal = this.activeGoal();
    const titleBody = raw ? (raw.length > 74 ? `${raw.slice(0, 71)}...` : raw) : `Question about ${goal.label}`;
    const bodyLines = [
      `**Architecture Track:** ${goal.label}`,
      `**Learning Tree:** https://whizba.ng/learning-tree`,
      '',
      '### Question',
      raw || '_Write your question here..._',
      ...buildCourseProgressMarkdownLines(id => this.getStatus(id)),
    ];
    const params = new URLSearchParams({
      category: 'q-a',
      title: `[Learning Tree] ${titleBody}`,
      body: bodyLines.join('\n'),
    });
    return `https://github.com/whizbang-lib/whizbang/discussions/new?${params.toString()}`;
  }

  selectGoal(goalId: string): void {
    this.pathService.setActiveGoal(goalId, false);
    const preset = LEARNING_GOAL_PRESETS.find(g => g.id === goalId);
    if (preset && preset.targetNodeIds.length > 0) {
      this.selectedId.set(preset.targetNodeIds[0]);
    }
  }

  planActiveGoal(): void {
    this.pathService.setActiveGoal(this.activeGoalId(), true);
    this.flash('Added all missing prerequisites for this goal to your plan.');
  }

  planSubtree(nodeId: string): void {
    this.pathService.addClosureToPlan([nodeId]);
    this.flash('Added this node and its upstream prerequisites to your plan.');
  }

  onGoalStatementChange(statement: string): void {
    this.pathService.setGoalStatement(statement);
  }

  exportPath(): void {
    if (typeof window === 'undefined') return;
    const blob = new Blob([this.pathService.exportJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'whizbang-learning-path.json';
    a.click();
    URL.revokeObjectURL(url);
    this.flash('Exported learning path JSON.');
  }

  onImportFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = this.pathService.importJson(String(reader.result ?? ''));
      this.flash(res.ok ? 'Imported learning path!' : res.error);
      input.value = '';
    };
    reader.readAsText(file);
  }

  resetPath(): void {
    this.pathService.resetAll();
    this.flash('Cleared saved progress and notes.');
  }

  private flash(msg: string): void {
    this.feedbackMessage.set(msg);
    setTimeout(() => {
      if (this.feedbackMessage() === msg) {
        this.feedbackMessage.set('');
      }
    }, 3500);
  }
}
