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
    { episode: 'Course Map', title: '18-Module Microservices Course Overview', duration: 'Overview', slug: 'learn/course/course-overview', status: 'Planned' },
    { episode: 'Module 01', title: 'Why Microservices (and When NOT to Use Them)', duration: '~14 min', slug: 'learn/course/module-01-why-microservices', status: 'Planned' },
    { episode: 'Module 02', title: 'Domain Boundaries & Event Storming', duration: '~16 min', slug: 'learn/course/module-02-domain-boundaries-event-storming', status: 'Planned' },
    { episode: 'Module 03', title: 'Communication Styles, Outbox, Inbox & Sagas', duration: '~18 min', slug: 'learn/course/module-03-communication-outbox-sagas', status: 'Planned' },
    { episode: 'Module 04', title: 'Async Messaging & REST API Semantics', duration: '~15 min', slug: 'learn/course/module-04-async-rest-semantics', status: 'Planned' },
    { episode: 'Module 05', title: 'Service Composition & Data Join Anti-Patterns', duration: '~16 min', slug: 'learn/course/module-05-service-composition-anti-patterns', status: 'Planned' },
    { episode: 'Module 06', title: 'Building Asynchronous Event-Driven Workflows', duration: '~17 min', slug: 'learn/course/module-06-async-event-driven-workflows', status: 'Planned' },
    { episode: 'Module 07', title: 'Edge Gateways, BFF & Real-Time Push UX', duration: '~15 min', slug: 'learn/course/module-07-edge-gateways-bff-realtime', status: 'Planned' },
    { episode: 'Module 08', title: 'Data Ownership, Storage Reclamation & CDC', duration: '~17 min', slug: 'learn/course/module-08-data-ownership-cdc', status: 'Planned' },
    { episode: 'Module 09', title: 'Fault Tolerance, Backpressure & Bulkheads', duration: '~17 min', slug: 'learn/course/module-09-fault-tolerance-backpressure', status: 'Planned' },
    { episode: 'Module 10', title: 'Contracts, Type Identity & Schema Evolution', duration: '~16 min', slug: 'learn/course/module-10-contracts-type-identity-evolution', status: 'Planned' },
    { episode: 'Module 11', title: 'Testing Microservices at Every Pyramid Layer', duration: '~17 min', slug: 'learn/course/module-11-testing-microservices-pyramid', status: 'Planned' },
    { episode: 'Module 12', title: 'Distributed Observability, Tracing & Alerting', duration: '~16 min', slug: 'learn/course/module-12-distributed-observability-tracing', status: 'Planned' },
    { episode: 'Module 13', title: 'Analytical Reporting, Caching & Lakehouse ELT', duration: '~15 min', slug: 'learn/course/module-13-analytics-caching-lakehouse', status: 'Planned' },
    { episode: 'Module 14', title: 'Repository Strategy, CI/CD & GitOps', duration: '~15 min', slug: 'learn/course/module-14-repo-strategy-cicd-gitops', status: 'Planned' },
    { episode: 'Module 15', title: 'Blue-Green, Canary & Zero-Downtime Upgrades', duration: '~16 min', slug: 'learn/course/module-15-zero-downtime-blue-green-canary', status: 'Planned' },
    { episode: 'Module 16', title: 'Containers, Aspire Orchestration & 12-Factor Config', duration: '~16 min', slug: 'learn/course/module-16-containers-aspire-12factor-config', status: 'Planned' },
    { episode: 'Module 17', title: 'Kubernetes Probes, Autoscaling & Partitions', duration: '~16 min', slug: 'learn/course/module-17-kubernetes-probes-autoscaling-partitions', status: 'Planned' },
    { episode: 'Module 18', title: 'SLIs, SLOs, Metrics & Engineering Governance', duration: '~15 min', slug: 'learn/course/module-18-slis-slos-metrics-governance', status: 'Planned' },
  ];
}
