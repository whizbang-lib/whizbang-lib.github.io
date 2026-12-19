import { Component, Input } from "@angular/core";
import { CommonModule } from "@angular/common";
import { YouTubePlayerModule } from "@angular/youtube-player";

@Component({
  selector: 'wb-video',
  standalone: true,
  imports: [CommonModule, YouTubePlayerModule],
  template: `
    <div class="wb-video-card">
      @if (title || track || duration) {
        <div class="wb-video-header">
          <div class="wb-video-meta">
            @if (track) {
              <span class="wb-video-badge">{{ track }}</span>
            }
            @if (title) {
              <span class="wb-video-title">{{ title }}</span>
            }
          </div>
          <div class="wb-video-actions">
            @if (duration) {
              <span class="wb-video-duration"><i class="pi pi-clock"></i> {{ duration }}</span>
            }
            @if (isLiveVideo) {
              <a class="wb-video-link" [href]="'https://www.youtube.com/watch?v=' + id" target="_blank" rel="noopener">
                Watch on YouTube <i class="pi pi-external-link"></i>
              </a>
            }
          </div>
        </div>
      }

      @if (isLiveVideo) {
        <div class="wb-video-frame">
          <youtube-player [videoId]="id" width="100%" height="420"></youtube-player>
        </div>
      } @else {
        <div class="wb-video-placeholder">
          <div class="wb-video-play-ring" aria-hidden="true">
            <i class="pi pi-play"></i>
          </div>
          <div class="wb-video-placeholder-text">
            <div class="wb-video-eyebrow">Companion Video Episode (Script & Diagrams Ready)</div>
            <div class="wb-video-headline">{{ title || 'Video Walkthrough' }}</div>
            <p class="wb-video-sub">Designed to stand alone on YouTube and accompany this step-by-step guide.</p>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .wb-video-card {
      margin: 1.5rem 0;
      border: 1px solid var(--p-content-border-color, rgba(255, 255, 255, 0.12));
      border-radius: 0.75rem;
      background: var(--p-content-background, rgba(255, 255, 255, 0.03));
      overflow: hidden;
    }
    .wb-video-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.75rem 1rem;
      border-bottom: 1px solid var(--p-content-border-color, rgba(255, 255, 255, 0.1));
      background: rgba(99, 102, 241, 0.06);
    }
    .wb-video-meta {
      display: flex;
      align-items: center;
      gap: 0.625rem;
      flex-wrap: wrap;
    }
    .wb-video-badge {
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      padding: 0.2rem 0.55rem;
      border-radius: 999px;
      background: var(--p-primary-color, #6366f1);
      color: #ffffff;
    }
    .wb-video-title {
      font-weight: 600;
      font-size: 0.95rem;
    }
    .wb-video-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
      font-size: 0.85rem;
    }
    .wb-video-duration {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      opacity: 0.8;
    }
    .wb-video-link {
      color: var(--p-primary-color, #818cf8);
      text-decoration: none;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
    }
    .wb-video-link:hover {
      text-decoration: underline;
    }
    .wb-video-frame {
      background: #000000;
    }
    .wb-video-placeholder {
      display: flex;
      align-items: center;
      gap: 1.25rem;
      padding: 1.75rem 1.5rem;
      background: radial-gradient(circle at top left, rgba(99, 102, 241, 0.14), transparent 65%);
    }
    .wb-video-play-ring {
      width: 3.5rem;
      height: 3.5rem;
      border-radius: 999px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid var(--p-primary-color, #6366f1);
      background: rgba(99, 102, 241, 0.15);
      color: var(--p-primary-color, #818cf8);
      font-size: 1.2rem;
    }
    .wb-video-eyebrow {
      font-size: 0.78rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      font-weight: 600;
      color: var(--p-primary-color, #818cf8);
      margin-bottom: 0.25rem;
    }
    .wb-video-headline {
      font-size: 1.05rem;
      font-weight: 600;
      margin-bottom: 0.25rem;
    }
    .wb-video-sub {
      margin: 0;
      font-size: 0.88rem;
      opacity: 0.78;
    }
  `]
})
export class WbVideoComponent {
  @Input({ required: true }) id = '';
  @Input() title = '';
  @Input() duration = '';
  @Input() track = '';

  get isLiveVideo(): boolean {
    return !!this.id && this.id !== 'placeholder' && !this.id.startsWith('planned:');
  }
}
