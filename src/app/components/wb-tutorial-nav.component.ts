import { Component, Input } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";

@Component({
  selector: 'wb-tutorial-nav',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    @if (prevSlug || nextSlug) {
      <nav aria-label="Tutorial progression" class="wb-tutorial-nav">
        @if (stepLabel) {
          <div class="wb-tutorial-progress">{{ stepLabel }}</div>
        }
        <div class="wb-tutorial-links">
          <div class="wb-tutorial-slot">
            @if (prevSlug) {
              <a class="wb-tutorial-btn wb-tutorial-btn--prev" [routerLink]="['/docs', version, prevSlug]">
                <span class="wb-tutorial-dir"><i class="pi pi-arrow-left"></i> Previous</span>
                <span class="wb-tutorial-label">{{ prevTitle || 'Previous Step' }}</span>
              </a>
            }
          </div>

          <div class="wb-tutorial-slot wb-tutorial-slot--right">
            @if (nextSlug) {
              <a class="wb-tutorial-btn wb-tutorial-btn--next" [routerLink]="['/docs', version, nextSlug]">
                <span class="wb-tutorial-dir">Next <i class="pi pi-arrow-right"></i></span>
                <span class="wb-tutorial-label">{{ nextTitle || 'Next Tutorial' }}</span>
              </a>
            }
          </div>
        </div>
      </nav>
    }
  `,
  styles: [`
    .wb-tutorial-nav {
      margin-top: 3rem;
      padding-top: 1.5rem;
      border-top: 1px solid var(--p-content-border-color, rgba(255, 255, 255, 0.14));
    }
    .wb-tutorial-progress {
      font-size: 0.8rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      opacity: 0.72;
      margin-bottom: 0.75rem;
    }
    .wb-tutorial-links {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1rem;
    }
    @media (max-width: 640px) {
      .wb-tutorial-links {
        grid-template-columns: 1fr;
      }
    }
    .wb-tutorial-slot--right {
      display: flex;
      justify-content: flex-end;
    }
    .wb-tutorial-btn {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      padding: 1rem 1.25rem;
      border-radius: 0.75rem;
      text-decoration: none;
      border: 1px solid var(--p-content-border-color, rgba(255, 255, 255, 0.15));
      transition: transform 0.15s ease, border-color 0.15s ease, background 0.15s ease;
      width: 100%;
    }
    .wb-tutorial-btn--prev {
      background: var(--p-content-background, rgba(255, 255, 255, 0.03));
      color: var(--p-text-color, inherit);
    }
    .wb-tutorial-btn--prev:hover {
      border-color: var(--p-primary-color, #6366f1);
      transform: translateY(-1px);
    }
    .wb-tutorial-btn--next {
      text-align: right;
      background: rgba(99, 102, 241, 0.14);
      border-color: var(--p-primary-color, #6366f1);
      color: var(--p-text-color, inherit);
    }
    .wb-tutorial-btn--next:hover {
      background: rgba(99, 102, 241, 0.24);
      transform: translateY(-1px);
    }
    .wb-tutorial-dir {
      font-size: 0.78rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--p-primary-color, #818cf8);
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
    }
    .wb-tutorial-btn--next .wb-tutorial-dir {
      justify-content: flex-end;
    }
    .wb-tutorial-label {
      font-size: 1rem;
      font-weight: 600;
    }
  `]
})
export class WbTutorialNavComponent {
  @Input() version = 'v1.0.0';
  @Input() prevSlug = '';
  @Input() prevTitle = '';
  @Input() nextSlug = '';
  @Input() nextTitle = '';
  @Input() stepLabel = '';
}
