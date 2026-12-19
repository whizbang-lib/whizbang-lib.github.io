import { Component, Input, OnDestroy, OnInit, computed, signal } from "@angular/core";
import { CommonModule } from "@angular/common";

interface DiagramNode {
  id: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  role: 'caller' | 'dispatcher' | 'handler' | 'store' | 'worker' | 'transport';
}

interface DiagramStep {
  from: string;
  to: string;
  packet: string;
  caption: string;
}

interface DiagramPreset {
  title: string;
  nodes: DiagramNode[];
  steps: DiagramStep[];
}

const PRESETS: Record<string, DiagramPreset> = {
  'mediator-in-process': {
    title: 'In-Process Mediator Flow (Zero Broker Required)',
    nodes: [
      { id: 'api', label: 'Caller / Endpoint', sublabel: 'HTTP or Service', x: 30, y: 75, role: 'caller' },
      { id: 'disp', label: 'IDispatcher', sublabel: 'LocalInvokeAsync', x: 240, y: 75, role: 'dispatcher' },
      { id: 'rec', label: 'IReceptor', sublabel: 'CreateOrderReceptor', x: 455, y: 75, role: 'handler' },
      { id: 'res', label: 'OrderReceipt', sublabel: 'Typed Result', x: 665, y: 75, role: 'store' },
    ],
    steps: [
      { from: 'api', to: 'disp', packet: 'PlaceOrder', caption: '1. Endpoint dispatches the PlaceOrder command through IDispatcher.LocalInvokeAsync.' },
      { from: 'disp', to: 'rec', packet: 'Direct Call', caption: '2. Source-generated dispatch invokes CreateOrderReceptor with zero reflection.' },
      { from: 'rec', to: 'res', packet: 'OrderReceipt', caption: '3. Receptor returns the typed OrderReceipt directly in the same process.' },
    ],
  },
  'validation-pipeline': {
    title: 'Priority Receptors & Command Refusal',
    nodes: [
      { id: 'caller', label: 'Caller', sublabel: 'SendAsync', x: 30, y: 75, role: 'caller' },
      { id: 'guard', label: 'Priority 1', sublabel: 'ValidationGuard', x: 240, y: 75, role: 'dispatcher' },
      { id: 'domain', label: 'Priority 2', sublabel: 'OrderHandler', x: 455, y: 75, role: 'handler' },
      { id: 'cascade', label: 'Cascade Out', sublabel: 'OrderAccepted', x: 665, y: 75, role: 'store' },
    ],
    steps: [
      { from: 'caller', to: 'guard', packet: 'SubmitCart', caption: '1. Priority 1 guard inspects invariants before business execution starts.' },
      { from: 'guard', to: 'domain', packet: 'Validated', caption: '2. Valid commands flow onward to Priority 2; invalid commands refuse early.' },
      { from: 'domain', to: 'cascade', packet: 'Cascade()', caption: '3. Accepted commands cascade typed follow-on events automatically.' },
    ],
  },
  'events-and-perspectives': {
    title: 'Write Decisions (Receptor) -> Read Projections (Perspective)',
    nodes: [
      { id: 'cmd', label: 'Receptor', sublabel: 'Emits IEvent', x: 30, y: 75, role: 'handler' },
      { id: 'ev', label: 'OrderCreated', sublabel: 'Stream Event', x: 240, y: 75, role: 'transport' },
      { id: 'per', label: 'IPerspectiveFor', sublabel: 'Apply(model, evt)', x: 455, y: 75, role: 'worker' },
      { id: 'lens', label: 'ILensQuery', sublabel: 'Read Model Query', x: 665, y: 75, role: 'store' },
    ],
    steps: [
      { from: 'cmd', to: 'ev', packet: 'OrderCreated', caption: '1. Receptor enforces rules and produces an immutable domain event with a StreamId.' },
      { from: 'ev', to: 'per', packet: 'Apply()', caption: '2. Perspective folds each event into an isolated query-ready read model.' },
      { from: 'per', to: 'lens', packet: 'OrderView', caption: '3. Read endpoints query OrderView cleanly via ILensQuery without touching write logic.' },
    ],
  },
  'durable-outbox': {
    title: 'Atomic State + Outbox Transaction & Durable Background Drain',
    nodes: [
      { id: 'app', label: 'Handler', sublabel: 'Single DB Tx', x: 30, y: 75, role: 'caller' },
      { id: 'pg', label: 'wh_outbox', sublabel: 'PostgreSQL Tx', x: 240, y: 75, role: 'store' },
      { id: 'worker', label: 'Drain Worker', sublabel: 'Claim + FIFO', x: 455, y: 75, role: 'worker' },
      { id: 'broker', label: 'Transport', sublabel: 'Broker / Local', x: 665, y: 75, role: 'transport' },
    ],
    steps: [
      { from: 'app', to: 'pg', packet: 'Data + Outbox', caption: '1. Domain state and outbound message commit together in one PostgreSQL transaction.' },
      { from: 'pg', to: 'worker', packet: 'NOTIFY Wake', caption: '2. ClaimWorker + OutboxDrainWorker lease and fetch rows in stream FIFO order.' },
      { from: 'worker', to: 'broker', packet: 'Publish ACK', caption: '3. Transport publishes safely; a process crash before ACK simply retries on recovery.' },
    ],
  },
  'cross-service-messaging': {
    title: 'Splitting Services Across a Broker Without Rewriting Domain Logic',
    nodes: [
      { id: 'svcA', label: 'Orders Outbox', sublabel: 'wh_outbox', x: 30, y: 75, role: 'caller' },
      { id: 'broker', label: 'Topic / Broker', sublabel: 'RabbitMQ / ASB', x: 240, y: 75, role: 'transport' },
      { id: 'inbox', label: 'Shipping Inbox', sublabel: 'wh_inbox (Dedup)', x: 455, y: 75, role: 'store' },
      { id: 'svcB', label: 'Shipping Receptor', sublabel: 'CreateShipment', x: 665, y: 75, role: 'handler' },
    ],
    steps: [
      { from: 'svcA', to: 'broker', packet: 'OrderCreated', caption: '1. Orders service publishes OrderCreated to the configured topic envelope.' },
      { from: 'broker', to: 'inbox', packet: 'At-Least-Once', caption: '2. Shipping consumer stores message headers + bytes in wh_inbox, deduplicating retries.' },
      { from: 'inbox', to: 'svcB', packet: 'Local Dispatch', caption: '3. InboxDispatchWorker invokes Shipping IReceptor identically to local dispatch.' },
    ],
  },
  'per-stream-workers': {
    title: 'Per-Stream FIFO Affinity Across Competing Worker Pods',
    nodes: [
      { id: 'q', label: 'Inbound Stream', sublabel: 'Concurrent Arrivals', x: 30, y: 75, role: 'transport' },
      { id: 'ser', label: 'PerStreamSerializer', sublabel: 'Keyed by StreamId', x: 240, y: 75, role: 'dispatcher' },
      { id: 'lease', label: 'LeaseHandle', sublabel: 'Heartbeat + Renew', x: 455, y: 75, role: 'worker' },
      { id: 'dlq', label: 'Done / DLQ', sublabel: 'wh_dead_letters', x: 665, y: 75, role: 'store' },
    ],
    steps: [
      { from: 'q', to: 'ser', packet: 'Stream A #1, #2', caption: '1. Messages on the same StreamId route to one serial channel; unrelated streams run in parallel.' },
      { from: 'ser', to: 'lease', packet: 'Leased Work', caption: '2. Active leases renew automatically in LeaseRenewalWorker while handlers run.' },
      { from: 'lease', to: 'dlq', packet: 'Commit or DLQ', caption: '3. Success marks completed; repeated failures past MaxAttempts quarantine into wh_dead_letters.' },
    ],
  },
  'bff-signalr': {
    title: 'Materialized BFF Perspective + Real-Time SignalR UX',
    nodes: [
      { id: 'ui', label: 'Browser UI', sublabel: '202 Accepted', x: 30, y: 75, role: 'caller' },
      { id: 'per', label: 'BFF Perspective', sublabel: 'OrderSummaryView', x: 240, y: 75, role: 'worker' },
      { id: 'sig', label: 'SignalR Hook', sublabel: 'Tenant/Stream Group', x: 455, y: 75, role: 'transport' },
      { id: 'lens', label: 'Lens Query / Push', sublabel: 'Zero Polling UI', x: 665, y: 75, role: 'store' },
    ],
    steps: [
      { from: 'ui', to: 'per', packet: 'Async Events', caption: '1. Backend services settle events asynchronously into a materialized BFF Perspective.' },
      { from: 'per', to: 'sig', packet: 'PerspectiveDone', caption: '2. SignalR notification hooks push targeted updates to scoped tenant/user groups.' },
      { from: 'sig', to: 'lens', packet: 'Fresh Read Model', caption: '3. Client updates immediately via push or [RestLens] / GraphQL ILensQuery with no polling.' },
    ],
  },
  'production-readiness': {
    title: 'Startup Gates, Managed Health Probes & Circuit Breakers',
    nodes: [
      { id: 'boot', label: 'Startup Pipeline', sublabel: 'ISchemaReadyGate', x: 30, y: 75, role: 'worker' },
      { id: 'probe', label: 'Health Probes', sublabel: '/alive vs /health', x: 240, y: 75, role: 'dispatcher' },
      { id: 'cb', label: 'CircuitBreaker', sublabel: 'Cooldown / Fallback', x: 455, y: 75, role: 'handler' },
      { id: 'otel', label: 'OpenTelemetry', sublabel: 'Traces + 6 Meters', x: 665, y: 75, role: 'store' },
    ],
    steps: [
      { from: 'boot', to: 'probe', packet: 'Migrate -> Ready', caption: '1. /alive stays green during startup migrations while readiness gates defer DB traffic safely.' },
      { from: 'probe', to: 'cb', packet: 'Protected Call', caption: '2. CircuitBreaker<T> fails fast on sustained outages and StreamRateLimiter bounds concurrency.' },
      { from: 'cb', to: 'otel', packet: 'W3C Hops + Metrics', caption: '3. WhizbangActivitySource and WhizbangMeters export distributed hops to OTLP/Aspire.' },
    ],
  },
};

@Component({
  selector: 'wb-animated-diagram',
  standalone: true,
  imports: [CommonModule],
  template: `
    <figure class="wb-anim-card">
      <div class="wb-anim-toolbar">
        <div class="wb-anim-title">{{ activePreset.title }}</div>
        <div class="wb-anim-controls">
          <button type="button" class="wb-anim-btn" (click)="togglePlay()">
            <i class="pi" [ngClass]="playing() ? 'pi-pause' : 'pi-play'"></i>
            {{ playing() ? 'Pause' : 'Play' }}
          </button>
          <button type="button" class="wb-anim-btn" (click)="nextStep()">
            <i class="pi pi-step-forward"></i> Step
          </button>
        </div>
      </div>

      <svg viewBox="0 0 860 190" class="wb-anim-svg" role="img" [attr.aria-label]="activePreset.title">
        @for (edge of edges(); track edge.id) {
          <line
            [attr.x1]="edge.x1" [attr.y1]="edge.y1"
            [attr.x2]="edge.x2" [attr.y2]="edge.y2"
            [class.wb-edge-active]="edge.active"
            class="wb-edge" />
        }

        @for (node of activePreset.nodes; track node.id) {
          <g [attr.transform]="'translate(' + node.x + ',' + node.y + ')'"
             [class.wb-node-active]="isNodeHighlighted(node.id)"
             class="wb-node">
            <rect width="165" height="62" rx="10" class="wb-node-box" />
            <text x="82.5" y="27" text-anchor="middle" class="wb-node-label">{{ node.label }}</text>
            <text x="82.5" y="46" text-anchor="middle" class="wb-node-sub">{{ node.sublabel }}</text>
          </g>
        }

        @if (activePacket(); as pkt) {
          <g [attr.transform]="'translate(' + pkt.x + ',' + pkt.y + ')'" class="wb-packet">
            <rect x="-48" y="-13" width="96" height="24" rx="12" class="wb-packet-pill" />
            <text x="0" y="3" text-anchor="middle" class="wb-packet-text">{{ pkt.label }}</text>
          </g>
        }
      </svg>

      <figcaption class="wb-anim-caption">
        {{ currentStep().caption }}
      </figcaption>
    </figure>
  `,
  styles: [`
    .wb-anim-card {
      margin: 1.5rem 0;
      border: 1px solid var(--p-content-border-color, rgba(255, 255, 255, 0.14));
      border-radius: 0.75rem;
      background: var(--p-content-background, rgba(15, 23, 42, 0.35));
      overflow: hidden;
    }
    .wb-anim-toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      padding: 0.65rem 1rem;
      border-bottom: 1px solid var(--p-content-border-color, rgba(255, 255, 255, 0.1));
      background: rgba(99, 102, 241, 0.08);
    }
    .wb-anim-title {
      font-weight: 600;
      font-size: 0.9rem;
    }
    .wb-anim-controls {
      display: flex;
      gap: 0.5rem;
    }
    .wb-anim-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.3rem 0.7rem;
      border-radius: 0.45rem;
      border: 1px solid var(--p-content-border-color, rgba(255, 255, 255, 0.2));
      background: transparent;
      color: inherit;
      cursor: pointer;
      font-size: 0.8rem;
      font-weight: 500;
    }
    .wb-anim-btn:hover {
      border-color: var(--p-primary-color, #6366f1);
    }
    .wb-anim-svg {
      width: 100%;
      height: auto;
      display: block;
    }
    .wb-edge {
      stroke: rgba(148, 163, 184, 0.45);
      stroke-width: 2.5;
      stroke-dasharray: 6 5;
      transition: stroke 0.3s ease;
    }
    .wb-edge-active {
      stroke: #818cf8;
      stroke-width: 3.5;
      animation: wb-dash 0.9s linear infinite;
    }
    @keyframes wb-dash {
      to { stroke-dashoffset: -22; }
    }
    .wb-node-box {
      fill: rgba(30, 41, 59, 0.85);
      stroke: rgba(148, 163, 184, 0.45);
      stroke-width: 1.5;
      transition: stroke 0.25s ease, fill 0.25s ease;
    }
    .wb-node-active .wb-node-box {
      stroke: #818cf8;
      stroke-width: 2.5;
      fill: rgba(99, 102, 241, 0.22);
    }
    .wb-node-label {
      fill: #f8fafc;
      font-size: 13px;
      font-weight: 700;
    }
    .wb-node-sub {
      fill: #cbd5e1;
      font-size: 11px;
    }
    .wb-packet {
      transition: transform 0.55s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .wb-packet-pill {
      fill: #4f46e5;
      stroke: #c7d2fe;
      stroke-width: 1.5;
    }
    .wb-packet-text {
      fill: #ffffff;
      font-size: 11px;
      font-weight: 700;
    }
    .wb-anim-caption {
      padding: 0.75rem 1rem;
      font-size: 0.88rem;
      border-top: 1px solid var(--p-content-border-color, rgba(255, 255, 255, 0.08));
      opacity: 0.92;
    }
  `]
})
export class WbAnimatedDiagramComponent implements OnInit, OnDestroy {
  @Input({ required: true }) preset = 'mediator-in-process';

  readonly stepIndex = signal(0);
  readonly playing = signal(true);
  private timer: any;

  get activePreset(): DiagramPreset {
    return PRESETS[this.preset] ?? PRESETS['mediator-in-process'];
  }

  readonly currentStep = computed(() => {
    const steps = this.activePreset.steps;
    return steps[this.stepIndex() % steps.length];
  });

  readonly edges = computed(() => {
    const nodes = this.activePreset.nodes;
    const step = this.currentStep();
    return nodes.slice(0, -1).map((fromNode, idx) => {
      const toNode = nodes[idx + 1];
      return {
        id: `${fromNode.id}-${toNode.id}`,
        x1: fromNode.x + 165,
        y1: fromNode.y + 31,
        x2: toNode.x,
        y2: toNode.y + 31,
        active: step?.from === fromNode.id && step?.to === toNode.id,
      };
    });
  });

  readonly activePacket = computed(() => {
    const step = this.currentStep();
    if (!step) return null;
    const from = this.activePreset.nodes.find(n => n.id === step.from);
    const to = this.activePreset.nodes.find(n => n.id === step.to);
    if (!from || !to) return null;
    return {
      x: (from.x + 165 + to.x) / 2,
      y: from.y + 31,
      label: step.packet,
    };
  });

  ngOnInit() {
    this.startTimer();
  }

  ngOnDestroy() {
    clearInterval(this.timer);
  }

  isNodeHighlighted(id: string): boolean {
    const s = this.currentStep();
    return !!s && (s.from === id || s.to === id);
  }

  togglePlay() {
    this.playing.update(p => !p);
    if (this.playing()) {
      this.startTimer();
    } else {
      clearInterval(this.timer);
    }
  }

  nextStep() {
    const count = this.activePreset.steps.length;
    this.stepIndex.update(i => (i + 1) % count);
  }

  private startTimer() {
    clearInterval(this.timer);
    this.timer = setInterval(() => this.nextStep(), 2400);
  }
}
