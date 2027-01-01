import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges, signal } from '@angular/core';
import { YouTubePlayerModule } from '@angular/youtube-player';
import { VideoCatalogEntry, VideoCatalogStatus, isVideoPlayable, resolveVideoEntry } from '../data/learning-tech-tree.data';

interface YouTubeIframeHandle {
  getCurrentTime?: () => number;
  getDuration?: () => number;
  getPlayerState?: () => number;
}

export interface VideoProgressUpdate {
  videoId: string;
  progressPct: number;
  completed: boolean;
}

@Component({
  selector: 'wb-video',
  standalone: true,
  imports: [CommonModule, YouTubePlayerModule],
  template: `
    @if (!isDisabled) {
    <div class="wb-video-card" [class.wb-video-hero]="variant === 'hero'" [class.wb-video-compact]="variant === 'compact'">
      @if (title || track || duration || (isLiveVideo && allowManualToggle)) {
        <div class="wb-video-header">
          <div class="wb-video-meta">
            @if (resolvedTrack) {
              <span class="wb-video-badge">{{ resolvedTrack }}</span>
            }
            @if (resolvedTitle) {
              <span class="wb-video-title">{{ resolvedTitle }}</span>
            }
          </div>
          <div class="wb-video-actions">
            @if (resolvedDuration) {
              <span class="wb-video-duration"><i class="pi pi-clock"></i> {{ resolvedDuration }}</span>
            }
            @if (isLiveVideo && allowManualToggle) {
              <button
                type="button"
                class="wb-watch-toggle"
                [class.completed]="completed"
                (click)="onToggleCompleted()"
                [title]="completed ? 'Watched / Complete — click to revert' : 'Mark video as watched / complete'"
              >
                <i [class]="completed ? 'pi pi-check-circle' : 'pi pi-circle'"></i>
                {{ completed ? 'Watched ✓' : (liveProgressPct() > 0 ? liveProgressPct() + '% · Mark Watched' : 'Mark Watched') }}
              </button>
            }
            @if (isLiveVideo) {
              <a class="wb-video-link" [href]="youtubeUrl" target="_blank" rel="noopener">
                YouTube <i class="pi pi-external-link"></i>
              </a>
            }
          </div>
        </div>
      }

      @if (isLiveVideo) {
        <div class="wb-video-frame">
          <youtube-player
            [videoId]="resolvedVideoId"
            [width]="1280"
            [height]="720"
            [startSeconds]="resolvedStartSeconds"
            [playerVars]="playerVars"
            [placeholderImageQuality]="'high'"
            [placeholderButtonLabel]="'Play ' + (resolvedTitle || 'Whizbang Video')"
            (ready)="onPlayerReady($event)"
            (stateChange)="onStateChange($event)"
          ></youtube-player>
        </div>
        @if (showWatchHint) {
          <div class="wb-video-footer-hint">
            <i class="pi pi-info-circle"></i>
            <span>
              Watching here automatically tracks completion (&ge;90% or end of video).
              If you watched on YouTube directly, use the toggle above anytime.
            </span>
          </div>
        }
      } @else {
        <div class="wb-video-placeholder">
          <div class="wb-video-play-ring" aria-hidden="true">
            <i class="pi pi-clock"></i>
          </div>
          <div class="wb-video-placeholder-text">
            <div class="wb-video-eyebrow">Coming Soon &middot; Companion Video</div>
            <div class="wb-video-headline">{{ resolvedTitle || 'Upcoming Video Walkthrough' }}</div>
            <p class="wb-video-sub">Currently in production to walk through this topic step by step.</p>
          </div>
        </div>
      }
    </div>
    }
  `,
  styles: [`
    .wb-video-card {
      margin: 1.5rem 0;
      border: 1px solid var(--p-content-border-color, rgba(255, 255, 255, 0.12));
      border-radius: 0.75rem;
      background: var(--p-content-background, rgba(255, 255, 255, 0.03));
      overflow: hidden;
    }
    .wb-video-card.wb-video-compact {
      margin: 0;
      border-radius: 12px;
      border-color: var(--wb-surface-border, rgba(148, 163, 184, 0.25));
      background: #0b1120;
    }
    .wb-video-card.wb-video-hero {
      margin: 0;
      border-radius: 16px;
      border: 1px solid rgba(255, 255, 255, 0.16);
      background: rgba(11, 17, 32, 0.85);
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(255, 124, 0, 0.12);
    }
    .wb-video-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem 0.75rem;
      padding: 0.65rem 0.9rem;
      border-bottom: 1px solid var(--p-content-border-color, rgba(255, 255, 255, 0.1));
      background: rgba(99, 102, 241, 0.08);
    }
    .wb-video-hero .wb-video-header {
      background: linear-gradient(90deg, rgba(255, 124, 0, 0.14), rgba(255, 0, 102, 0.1), rgba(123, 63, 248, 0.14));
      border-bottom-color: rgba(255, 255, 255, 0.1);
      color: #f8fafc;
    }
    .wb-video-compact .wb-video-header {
      background: rgba(15, 23, 42, 0.92);
      border-bottom-color: rgba(148, 163, 184, 0.2);
      color: #f8fafc;
    }
    .wb-video-compact .wb-video-link {
      color: #93c5fd;
    }
    .wb-video-meta {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
      min-width: 0;
    }
    .wb-video-badge {
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      padding: 0.18rem 0.5rem;
      border-radius: 999px;
      background: var(--p-primary-color, #6366f1);
      color: #ffffff;
      white-space: nowrap;
    }
    .wb-video-hero .wb-video-badge {
      background: linear-gradient(90deg, #ff7c00, #ff0066);
    }
    .wb-video-title {
      font-weight: 600;
      font-size: 0.9rem;
      line-height: 1.25;
    }
    .wb-video-actions {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      font-size: 0.8rem;
      flex-wrap: wrap;
    }
    .wb-video-duration {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      opacity: 0.82;
    }
    .wb-watch-toggle {
      display: inline-flex;
      align-items: center;
      gap: 0.32rem;
      padding: 0.24rem 0.58rem;
      border-radius: 999px;
      border: 1px solid rgba(148, 163, 184, 0.45);
      background: rgba(15, 23, 42, 0.65);
      color: #e2e8f0;
      font-size: 0.74rem;
      font-weight: 700;
      cursor: pointer;
      transition: border-color 0.14s ease, background 0.14s ease, color 0.14s ease;
    }
    .wb-watch-toggle:hover {
      border-color: #10b981;
      color: #ffffff;
    }
    .wb-watch-toggle.completed {
      border-color: #10b981;
      background: rgba(16, 185, 129, 0.22);
      color: #6ee7b7;
    }
    .wb-video-link {
      color: var(--p-primary-color, #818cf8);
      text-decoration: none;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      white-space: nowrap;
    }
    .wb-video-hero .wb-video-link {
      color: #fda4af;
    }
    .wb-video-link:hover {
      text-decoration: underline;
    }
    .wb-video-frame {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 9;
      background: #000000;
      overflow: hidden;
    }
    .wb-video-frame ::ng-deep youtube-player,
    .wb-video-frame ::ng-deep iframe,
    .wb-video-frame ::ng-deep .youtube-player-placeholder {
      position: absolute !important;
      inset: 0 !important;
      width: 100% !important;
      height: 100% !important;
      display: block !important;
    }
    .wb-video-footer-hint {
      display: flex;
      align-items: flex-start;
      gap: 0.45rem;
      padding: 0.48rem 0.8rem;
      font-size: 0.74rem;
      line-height: 1.4;
      color: #94a3b8;
      background: rgba(15, 23, 42, 0.75);
      border-top: 1px solid rgba(148, 163, 184, 0.16);
    }
    .wb-video-footer-hint i {
      margin-top: 0.12rem;
      color: #38bdf8;
      flex-shrink: 0;
    }
    .wb-video-placeholder {
      display: flex;
      align-items: center;
      gap: 1.25rem;
      padding: 1.5rem 1.35rem;
      background: radial-gradient(circle at top left, rgba(99, 102, 241, 0.14), transparent 65%);
    }
    .wb-video-play-ring {
      width: 3.25rem;
      height: 3.25rem;
      border-radius: 999px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid var(--p-primary-color, #6366f1);
      background: rgba(99, 102, 241, 0.15);
      color: var(--p-primary-color, #818cf8);
      font-size: 1.15rem;
    }
    .wb-video-eyebrow {
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      font-weight: 600;
      color: var(--p-primary-color, #818cf8);
      margin-bottom: 0.2rem;
    }
    .wb-video-headline {
      font-size: 1.02rem;
      font-weight: 600;
      margin-bottom: 0.2rem;
    }
    .wb-video-sub {
      margin: 0;
      font-size: 0.85rem;
      opacity: 0.78;
    }
  `]
})
export class WbVideoComponent implements OnChanges, OnDestroy {
  @Input({ required: true }) id = '';
  @Input() title = '';
  @Input() duration = '';
  @Input() track = '';
  @Input() playlistId = '';
  @Input() startSeconds: number | undefined;
  @Input() variant: 'default' | 'hero' | 'compact' = 'default';
  @Input() completed = false;
  @Input() progressPct = 0;
  @Input() allowManualToggle = false;
  @Input() showWatchHint = false;

  @Output() progressChanged = new EventEmitter<VideoProgressUpdate>();
  @Output() completedChanged = new EventEmitter<boolean>();

  readonly liveProgressPct = signal<number>(0);

  readonly playerVars: YT.PlayerVars = {
    rel: 0,
    modestbranding: 1,
    playsinline: 1,
  };

  private playerHandle: YouTubeIframeHandle | null = null;
  private pollTimer: ReturnType<typeof setInterval> | null = null;
  private autoCompletedForId = '';

  get catalogEntry(): VideoCatalogEntry | null {
    return resolveVideoEntry(this.id);
  }

  get isDisabled(): boolean {
    return this.catalogEntry?.status === 'Disabled';
  }

  get resolvedStatus(): VideoCatalogStatus {
    const entry = this.catalogEntry;
    if (entry) return entry.status;
    return this.isLiveVideo ? 'Available' : 'Coming Soon';
  }

  get resolvedVideoId(): string {
    const entry = this.catalogEntry;
    if (entry) return isVideoPlayable(entry) ? entry.videoId : '';
    return this.id;
  }

  get resolvedTitle(): string {
    return this.title || this.catalogEntry?.title || '';
  }

  get resolvedTrack(): string {
    return this.track || this.catalogEntry?.episode || '';
  }

  get resolvedDuration(): string {
    return this.duration || this.catalogEntry?.duration || '';
  }

  get resolvedPlaylistId(): string {
    return this.playlistId || this.catalogEntry?.playlistId || '';
  }

  get resolvedStartSeconds(): number | undefined {
    return this.startSeconds ?? this.catalogEntry?.startSeconds;
  }

  get isLiveVideo(): boolean {
    if (this.isDisabled) return false;
    const entry = this.catalogEntry;
    if (entry) return isVideoPlayable(entry);
    const vid = this.id;
    return !!vid && vid !== 'placeholder' && !vid.startsWith('planned:');
  }

  get youtubeUrl(): string {
    const base = `https://www.youtube.com/watch?v=${encodeURIComponent(this.resolvedVideoId)}`;
    return this.resolvedPlaylistId ? `${base}&list=${encodeURIComponent(this.resolvedPlaylistId)}` : base;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['id']) {
      this.stopPolling();
      this.playerHandle = null;
      this.autoCompletedForId = '';
      this.liveProgressPct.set(this.progressPct || 0);
    } else if (changes['progressPct']) {
      this.liveProgressPct.set(Math.max(this.liveProgressPct(), this.progressPct || 0));
    }
  }

  ngOnDestroy(): void {
    this.stopPolling();
  }

  onPlayerReady(event: { target: YouTubeIframeHandle }): void {
    this.playerHandle = event.target;
  }

  onStateChange(event: { data: number; target?: YouTubeIframeHandle }): void {
    if (event.target) {
      this.playerHandle = event.target;
    }
    const state = event.data;
    // YT.PlayerState.PLAYING === 1
    if (state === 1) {
      this.startPolling();
      this.sampleProgress();
      return;
    }
    // YT.PlayerState.ENDED === 0
    if (state === 0) {
      this.stopPolling();
      this.liveProgressPct.set(100);
      this.emitProgress(100, true);
      if (this.autoCompletedForId !== this.resolvedVideoId) {
        this.autoCompletedForId = this.resolvedVideoId;
        this.completedChanged.emit(true);
      }
      return;
    }
    this.stopPolling();
  }

  onToggleCompleted(): void {
    const next = !this.completed;
    if (next) {
      this.autoCompletedForId = this.resolvedVideoId;
      this.liveProgressPct.set(100);
    }
    this.completedChanged.emit(next);
  }

  private startPolling(): void {
    if (typeof window === 'undefined' || this.pollTimer) return;
    this.pollTimer = setInterval(() => this.sampleProgress(), 1000);
  }

  private stopPolling(): void {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  private sampleProgress(): void {
    const handle = this.playerHandle;
    if (!handle?.getCurrentTime || !handle?.getDuration) return;
    const duration = handle.getDuration();
    if (!duration || duration <= 0) return;
    const current = handle.getCurrentTime();
    const pct = Math.max(0, Math.min(100, Math.round((current / duration) * 100)));
    const nextPct = Math.max(this.liveProgressPct(), pct);
    this.liveProgressPct.set(nextPct);
    const finished = nextPct >= 90;
    this.emitProgress(nextPct, finished);
    if (finished && this.autoCompletedForId !== this.resolvedVideoId) {
      this.autoCompletedForId = this.resolvedVideoId;
      this.completedChanged.emit(true);
    }
  }

  private emitProgress(progressPct: number, completed: boolean): void {
    if (!this.isLiveVideo) return;
    this.progressChanged.emit({ videoId: this.resolvedVideoId, progressPct, completed });
  }
}
