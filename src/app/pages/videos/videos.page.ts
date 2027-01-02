import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CardModule } from 'primeng/card';
import {
  TREE_TIERS,
  TECH_TREE_NODES,
  VIDEO_PLAYLISTS,
  VideoCatalogEntry,
  findNodeIdForVideoKey,
  getFeaturedCatalogVideos,
  getVideoCatalogItems,
} from '../../data/learning-tech-tree.data';
import { LearningPathService } from '../../services/learning-path.service';
import { VideoProgressUpdate, WbVideoComponent } from '../../components/wb-video.component';

@Component({
  standalone: true,
  imports: [CardModule, CommonModule, RouterModule, WbVideoComponent],
  template: `
    <div class="container mt-4 pb-5">
      <div class="flex flex-column md:flex-row md:align-items-center justify-content-between gap-3">
        <div>
          <h1 class="m-0">Whizbang Video Library</h1>
          <p class="mt-2 mb-0 text-color-secondary">
            Driven by the live video catalog and paired directly with interactive tutorials, docs, and the Learning Tech Tree.
          </p>
        </div>
        <a
          [routerLink]="['/learning-tree']"
          class="border-round px-3 py-2 font-semibold inline-flex align-items-center gap-2 no-underline flex-shrink-0"
          style="background:linear-gradient(135deg,#2563eb,#4f46e5);color:#ffffff;"
        >
          <i class="pi pi-sitemap"></i> Open Learning Tree
        </a>
      </div>

      <!-- Featured / Overview Videos (from videos.json) -->
      <h2 class="mt-5 mb-2">Start Here &amp; Overview</h2>
      <p class="mt-0 text-color-secondary">
        Begin with the 90-second trailer, "Start Here - What is Whizbang?", and the Architecture &amp; Series Map.
      </p>
      <div class="grid">
        @for (item of featuredVideos; track item.key) {
          <div class="col-12 md:col-6 lg:col-4">
            <p-card [header]="item.episode" [subheader]="item.title + (item.duration ? ' · ' + item.duration : '')">
              <div class="flex flex-wrap gap-2 align-items-center mt-2">
                @if (item.status === 'Available') {
                  <button
                    type="button"
                    class="wb-vid-play-btn"
                    [class.active]="activeVideo()?.key === item.key"
                    (click)="selectVideo(item)"
                  >
                    <i class="pi pi-play"></i> {{ activeVideo()?.key === item.key ? 'Playing Below' : 'Watch Here' }}
                  </button>
                } @else {
                  <span class="wb-vid-soon-pill"><i class="pi pi-clock"></i> Coming Soon</span>
                }
                @if (item.playlistId) {
                  <a
                    [href]="'https://www.youtube.com/playlist?list=' + item.playlistId"
                    target="_blank"
                    rel="noopener"
                    class="text-sm font-medium no-underline hover:underline"
                  >
                    Playlist <i class="pi pi-external-link"></i>
                  </a>
                }
              </div>
            </p-card>
          </div>
        }
      </div>

      <!-- Embedded Site Player (plays selected featured or tutorial video cleanly) -->
      @if (activeVideo(); as current) {
        <section class="wb-videos-player-shell my-4" aria-label="Active video player">
          <wb-video
            [id]="current.key"
            [title]="current.title"
            [track]="current.episode"
            [duration]="current.duration ?? ''"
            [playlistId]="current.playlistId ?? ''"
            variant="compact"
            [completed]="isCompleted(current)"
            [progressPct]="pathService.getVideoProgressPct(current.videoId)"
            [allowManualToggle]="true"
            [showWatchHint]="true"
            (progressChanged)="onProgress($event, current)"
            (completedChanged)="onToggleComplete(current, $event)"
          />
        </section>
      }

      <!-- Track A: Progressive Getting Started Series -->
      <h2 class="mt-5 mb-1">Track A: Progressive Getting Started Series</h2>
      <p class="mt-0 text-color-secondary">
        Start with an in-process Mediator pattern inside one app, then layer events, Postgres durability, messaging, and production operations step by step.
        <a [href]="'https://www.youtube.com/playlist?list=' + playlists.series1" target="_blank" rel="noopener" class="ml-1">Series 1 Playlist</a>
        &middot;
        <a [href]="'https://www.youtube.com/playlist?list=' + playlists.series2" target="_blank" rel="noopener">Series 2 Playlist</a>
        &middot;
        <a [href]="'https://www.youtube.com/playlist?list=' + playlists.series3" target="_blank" rel="noopener">Series 3 Playlist</a>
      </p>
      <div class="grid">
        @for (item of gettingStartedVideos; track item.key) {
          <div class="col-12 md:col-6 lg:col-4">
            <p-card [header]="item.episode + ': ' + item.title" [subheader]="(item.duration || 'Coming Soon') + ' · ' + item.status">
              <div class="flex flex-wrap gap-3 align-items-center mt-2">
                @if (item.status === 'Available') {
                  <button
                    type="button"
                    class="wb-vid-play-btn"
                    [class.active]="activeVideo()?.key === item.key"
                    (click)="selectVideo(item)"
                  >
                    <i class="pi pi-play"></i> Watch Video
                  </button>
                } @else {
                  <span class="wb-vid-soon-pill"><i class="pi pi-clock"></i> Coming Soon</span>
                }
                @if (item.slug) {
                  <a [routerLink]="['/docs', 'v1.0.0', item.slug]" class="text-primary font-medium no-underline hover:underline">
                    Tutorial &amp; Code <i class="pi pi-arrow-right ml-1"></i>
                  </a>
                }
              </div>
            </p-card>
          </div>
        }
      </div>

      <!-- Track B: Microservices Architecture & Patterns Course -->
      <h2 class="mt-5 mb-1">Track B: Microservices Architecture &amp; Patterns Course</h2>
      <p class="mt-0 text-color-secondary">
        An 18-module architecture course modernized for .NET 10, .NET Aspire, Containers, PostgreSQL, and Whizbang.
      </p>
      <div class="grid">
        @for (item of courseModules; track item.key) {
          <div class="col-12 md:col-6 lg:col-4">
            <p-card [header]="item.episode + ': ' + item.title" [subheader]="(item.duration || 'Coming Soon') + ' · ' + item.status">
              <div class="flex flex-wrap gap-3 align-items-center mt-2">
                @if (item.status === 'Available') {
                  <button
                    type="button"
                    class="wb-vid-play-btn"
                    [class.active]="activeVideo()?.key === item.key"
                    (click)="selectVideo(item)"
                  >
                    <i class="pi pi-play"></i> Watch Video
                  </button>
                } @else {
                  <span class="wb-vid-soon-pill"><i class="pi pi-clock"></i> Coming Soon</span>
                }
                @if (item.slug) {
                  <a [routerLink]="['/docs', 'v1.0.0', item.slug]" class="text-primary font-medium no-underline hover:underline">
                    Open Module Outline <i class="pi pi-arrow-right ml-1"></i>
                  </a>
                }
              </div>
            </p-card>
          </div>
        }
      </div>

      <!-- Uncaptured Security / Specialized Tech Tree Topics Notice -->
      @if (unplannedTreeTopics().length > 0) {
        <section class="mt-5 p-4 border-round surface-card border-1 surface-border">
          <div class="text-xs font-bold uppercase text-orange-500 mb-1">Upcoming Video Plans Needed</div>
          <h3 class="m-0 text-lg font-bold">Learning Tree Topics Not Yet Captured in a Video Plan</h3>
          <p class="mt-1 mb-3 text-color-secondary">
            These capabilities are on the interactive Learning Tech Tree and have live docs, without a dedicated tutorial or course module script yet:
          </p>
          <div class="grid">
            @for (topic of unplannedTreeTopics(); track topic.id) {
              <div class="col-12 md:col-6">
                <div class="p-3 border-round border-1 surface-border h-full">
                  <div class="text-xs font-bold mb-1" [style.color]="tierColor(topic.tree)">
                    {{ topic.code }} &middot; {{ topic.treeLabel }}
                  </div>
                  <div class="font-bold mb-1">{{ topic.title }}</div>
                  <div class="text-sm text-color-secondary mb-2">{{ topic.summary }}</div>
                  <a [routerLink]="topic.primaryRoute" class="text-primary text-sm font-semibold no-underline hover:underline">
                    Open Reference Docs <i class="pi pi-arrow-right"></i>
                  </a>
                </div>
              </div>
            }
          </div>
        </section>
      }
    </div>
  `,
  styles: [`
    .wb-vid-play-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.35rem 0.78rem;
      border-radius: 999px;
      border: 1px solid var(--primary-color, #2563eb);
      background: rgba(37, 99, 235, 0.12);
      color: var(--primary-color, #3b82f6);
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
    }
    .wb-vid-play-btn.active,
    .wb-vid-play-btn:hover {
      background: linear-gradient(135deg, #2563eb, #4f46e5);
      color: #ffffff;
    }
    .wb-vid-soon-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.25rem 0.68rem;
      border-radius: 999px;
      border: 1px solid rgba(248, 175, 18, 0.45);
      background: rgba(248, 175, 18, 0.12);
      color: #f59e0b;
      font-size: 0.76rem;
      font-weight: 700;
    }
    .wb-videos-player-shell {
      max-width: 820px;
      margin: 1.25rem auto 1.75rem;
    }
  `],
})
export class VideosPage {
  readonly pathService = inject(LearningPathService);
  readonly playlists = VIDEO_PLAYLISTS;
  readonly featuredVideos: VideoCatalogEntry[] = getFeaturedCatalogVideos();
  readonly gettingStartedVideos: VideoCatalogEntry[] = getVideoCatalogItems('tutorial-');
  readonly courseModules: VideoCatalogEntry[] = getVideoCatalogItems('module-');

  readonly activeVideo = signal<VideoCatalogEntry | null>(
    this.featuredVideos.find(v => v.key === 'start-here' && v.status === 'Available') ??
      this.featuredVideos.find(v => v.status === 'Available') ??
      null
  );

  readonly unplannedTreeTopics = computed(() =>
    TECH_TREE_NODES.filter(n => !n.videoKeys || n.videoKeys.length === 0)
  );

  tierColor(tree: keyof typeof TREE_TIERS): string {
    return TREE_TIERS[tree].color;
  }

  selectVideo(entry: VideoCatalogEntry): void {
    this.activeVideo.set(entry);
  }

  isCompleted(entry: VideoCatalogEntry): boolean {
    if (this.pathService.isVideoWatched(entry.videoId)) return true;
    const nodeId = findNodeIdForVideoKey(entry.key);
    return nodeId ? this.pathService.getNodeStatus(nodeId) === 'learned' : false;
  }

  onProgress(update: VideoProgressUpdate, entry: VideoCatalogEntry): void {
    this.pathService.recordVideoProgress(
      update.videoId,
      update.progressPct,
      update.completed,
      findNodeIdForVideoKey(entry.key)
    );
  }

  onToggleComplete(entry: VideoCatalogEntry, completed: boolean): void {
    this.pathService.setVideoWatched(entry.videoId, completed, findNodeIdForVideoKey(entry.key));
  }
}
