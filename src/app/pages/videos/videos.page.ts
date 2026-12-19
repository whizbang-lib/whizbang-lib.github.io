import { Component } from "@angular/core";
import { CardModule } from "primeng/card";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";

interface VideoCatalogItem {
  episode: string;
  title: string;
  duration: string;
  slug: string;
  status: 'Available' | 'Planned';
}

@Component({
  standalone: true,
  imports: [CardModule, CommonModule, RouterModule],
  template: `
    <div class="container mt-4">
      <h1>Whizbang Video Library</h1>
      <p>Standalone YouTube lessons paired directly with interactive tutorials, animated architecture flows, and test-verified code.</p>

      <h2 class="mt-4">Track A: Progressive Getting Started Series</h2>
      <p>Start with an in-process Mediator pattern inside one app, then layer events, Postgres durability, messaging, and production operations step by step.</p>
      <div class="grid">
        @for (item of gettingStartedVideos; track item.slug) {
          <div class="col-12 md:col-6 lg:col-4">
            <p-card [header]="item.episode + ': ' + item.title" [subheader]="item.duration + ' · ' + item.status">
              <a [routerLink]="['/docs', 'v1.0.0', item.slug]" class="text-primary font-medium no-underline hover:underline">
                Open Tutorial & Code <i class="pi pi-arrow-right ml-1"></i>
              </a>
            </p-card>
          </div>
        }
      </div>

      <h2 class="mt-5">Track B: Microservices Architecture & Patterns Course</h2>
      <p>An 18-module architecture course modernized for .NET 10, .NET Aspire, Containers, PostgreSQL, and Whizbang.</p>
      <div class="grid">
        @for (item of courseModules; track item.episode) {
          <div class="col-12 md:col-6 lg:col-4">
            <p-card [header]="item.episode + ': ' + item.title" [subheader]="item.duration + ' · ' + item.status">
              <a [routerLink]="['/docs', 'v1.0.0', item.slug]" class="text-primary font-medium no-underline hover:underline">
                Open Module Outline <i class="pi pi-arrow-right ml-1"></i>
              </a>
            </p-card>
          </div>
        }
      </div>
    </div>
  `
})
export class VideosPage {
  readonly gettingStartedVideos: VideoCatalogItem[] = [
    { episode: 'Tutorial 01', title: 'The In-Process Mediator', duration: '~8 min', slug: 'learn/tutorials/01-in-process-mediator', status: 'Planned' },
    { episode: 'Tutorial 02', title: 'Validation & Receptor Pipelines', duration: '~9 min', slug: 'learn/tutorials/02-validation-and-pipeline', status: 'Planned' },
    { episode: 'Tutorial 03', title: 'Domain Events & Perspectives', duration: '~10 min', slug: 'learn/tutorials/03-events-and-perspectives', status: 'Planned' },
    { episode: 'Tutorial 04', title: 'Durable Outbox with PostgreSQL', duration: '~12 min', slug: 'learn/tutorials/04-durable-outbox-postgres', status: 'Planned' },
    { episode: 'Tutorial 05', title: 'Splitting Services & Cross-Service Messaging', duration: '~12 min', slug: 'learn/tutorials/05-cross-service-messaging', status: 'Planned' },
    { episode: 'Tutorial 06', title: 'Work Queues, Per-Stream Ordering & DLQ', duration: '~11 min', slug: 'learn/tutorials/06-work-queues-and-streams', status: 'Planned' },
    { episode: 'Tutorial 07', title: 'Real-Time UI Without Polling (BFF & SignalR)', duration: '~11 min', slug: 'learn/tutorials/07-bff-and-signalr', status: 'Planned' },
    { episode: 'Tutorial 08', title: 'Production Readiness: Health, Resilience & OTel', duration: '~12 min', slug: 'learn/tutorials/08-production-readiness', status: 'Planned' },
  ];

  readonly courseModules: VideoCatalogItem[] = [
    { episode: 'Course Map', title: '18-Module Microservices Course', duration: 'Series Overview', slug: 'learn/course/course-overview', status: 'Planned' },
  ];
}
