// System diagrams for each project, rendered by app/components/Diagram.tsx.
//
// A diagram is a list of layers drawn left → right. Each layer is a column of
// boxes. Edges should go from one layer to the next one so arrows stay clean.
//
// kind controls the box style:
//   client   - something a user touches (app, dashboard, chat)
//   service  - code I wrote that runs on a server
//   data     - databases, caches, queues, topics
//   external - third-party services and APIs (dashed border)
//   infra    - hosting, storage, schedulers
//   step     - a numbered step in a data-flow diagram

export type NodeKind = 'client' | 'service' | 'data' | 'external' | 'infra' | 'step'

export interface DiagramNode {
  id: string
  label: string
  sub?: string
  kind: NodeKind
}

export interface DiagramEdge {
  from: string
  to: string
  label?: string
  /** Draw an arrowhead on both ends (request + callback, sync both ways). */
  bi?: boolean
}

export interface Diagram {
  layers: DiagramNode[][]
  edges: DiagramEdge[]
}

export interface ProjectDiagrams {
  architecture: Diagram
  dataFlow: Diagram
}

type Step = [label: string, sub?: string]

/**
 * Builds a numbered left → right flow. Pass an array of steps in one slot to
 * branch (e.g. success / failure); every node in a layer links to every node
 * in the next one.
 */
function flow(...steps: (Step | Step[])[]): Diagram {
  let n = 0
  const layers: DiagramNode[][] = steps.map((slot) => {
    const group = (Array.isArray(slot[0]) ? slot : [slot]) as Step[]
    return group.map(([label, sub]) => {
      n += 1
      return { id: `s${n}`, label, sub, kind: 'step' as const }
    })
  })
  const edges: DiagramEdge[] = []
  for (let i = 0; i < layers.length - 1; i++) {
    for (const a of layers[i]) for (const b of layers[i + 1]) edges.push({ from: a.id, to: b.id })
  }
  return { layers, edges }
}

export const diagrams: Record<string, ProjectDiagrams> = {
  dertbag: {
    architecture: {
      layers: [
        [{ id: 'app', label: 'iOS App', sub: 'React Native · Expo', kind: 'client' }],
        [
          { id: 'proxy', label: 'Proxy API', sub: 'Node.js', kind: 'service' },
          { id: 'cdn', label: 'Image CDN', sub: 'on-the-fly resize', kind: 'infra' },
        ],
        [
          { id: 'redis', label: 'Redis Cache', sub: 'product catalogue', kind: 'data' },
          { id: 'shopify', label: 'Shopify', sub: 'Storefront API', kind: 'external' },
        ],
      ],
      edges: [
        { from: 'app', to: 'proxy', label: 'REST' },
        { from: 'app', to: 'cdn', label: 'images' },
        { from: 'proxy', to: 'redis', label: 'cache' },
        { from: 'proxy', to: 'shopify', label: 'webhooks', bi: true },
        { from: 'cdn', to: 'shopify', label: 'originals' },
      ],
    },
    dataFlow: flow(
      ['Product edited', 'in Shopify admin'],
      ['Webhook fires', 'to proxy server'],
      ['Cache invalidated', 'Redis key cleared'],
      ['App requests list', 'virtualised grid'],
      ['Served from cache', '< 100ms response'],
    ),
  },

  'panthera-lms': {
    architecture: {
      layers: [
        [{ id: 'web', label: 'Web App', sub: 'Next.js · SSR', kind: 'client' }],
        [
          { id: 'api', label: 'API Server', sub: 'Node.js', kind: 'service' },
          { id: 'jitsi', label: 'Jitsi Meet', sub: 'live classes', kind: 'external' },
        ],
        [
          { id: 'pg', label: 'PostgreSQL', sub: 'users · payments', kind: 'data' },
          { id: 'mongo', label: 'MongoDB', sub: 'courses · lessons', kind: 'data' },
          { id: 'paystack', label: 'Paystack', sub: 'payments', kind: 'external' },
          { id: 'cert', label: 'Certificates', sub: 'Puppeteer → PDF', kind: 'service' },
        ],
        [{ id: 'email', label: 'Email', sub: 'welcome · certs', kind: 'external' }],
      ],
      edges: [
        { from: 'web', to: 'api', label: 'REST' },
        { from: 'web', to: 'jitsi', label: 'embed' },
        { from: 'api', to: 'pg' },
        { from: 'api', to: 'mongo' },
        { from: 'api', to: 'paystack', bi: true },
        { from: 'api', to: 'cert' },
        { from: 'cert', to: 'email' },
      ],
    },
    dataFlow: flow(
      ['Student pays', 'Paystack checkout'],
      ['Webhook confirms', 'payment verified'],
      ['Auto-enrolled', 'welcome email sent'],
      ['Live classes', 'Jitsi room per class'],
      ['Course completed', 'requirements met'],
      ['Certificate sent', 'PDF by email'],
    ),
  },

  'abia-oneid': {
    architecture: {
      layers: [
        [{ id: 'app', label: 'Mobile App', sub: 'React Native · iOS', kind: 'client' }],
        [
          { id: 'faceio', label: 'FaceIO', sub: 'enrol + match', kind: 'external' },
          { id: 'sqlite', label: 'SQLite', sub: 'offline queue', kind: 'data' },
        ],
        [{ id: 'api', label: 'API Server', sub: 'Node.js · Express', kind: 'service' }],
        [
          { id: 'db', label: 'Database', sub: 'staff · attendance', kind: 'data' },
          { id: 'payroll', label: 'Payroll Reports', sub: 'monthly export', kind: 'service' },
        ],
      ],
      edges: [
        { from: 'app', to: 'faceio', label: 'verify' },
        { from: 'app', to: 'sqlite', label: 'record' },
        { from: 'sqlite', to: 'api', label: 'sync' },
        { from: 'faceio', to: 'api', label: 'result' },
        { from: 'api', to: 'db' },
        { from: 'api', to: 'payroll' },
      ],
    },
    dataFlow: flow(
      ['Employee enrols', 'face template saved'],
      ['Daily check-in', 'live capture'],
      ['FaceIO match', '70–95% accuracy'],
      ['Stored locally', 'SQLite if offline'],
      ['Synced + deduped', 'when back online'],
      ['Payroll report', 'monthly'],
    ),
  },

  openfields: {
    architecture: {
      layers: [
        [{ id: 'cdl', label: 'USDA CDL', sub: '30m crop rasters', kind: 'external' }],
        [{ id: 'proc', label: 'Processing', sub: 'Fused UDFs', kind: 'service' }],
        [
          { id: 'h3', label: 'H3 Index', sub: 'field polygons', kind: 'data' },
          { id: 'mapbox', label: 'Mapbox', sub: 'base map', kind: 'external' },
        ],
        [
          { id: 'cropview', label: 'CropView', sub: 'React · deck.gl', kind: 'client' },
          { id: 'site', label: 'Website', sub: 'Next.js · preview', kind: 'client' },
        ],
      ],
      edges: [
        { from: 'cdl', to: 'proc', label: 'rasters' },
        { from: 'proc', to: 'h3', label: 'polygons' },
        { from: 'h3', to: 'cropview', label: 'hex layers' },
        { from: 'mapbox', to: 'cropview' },
        { from: 'h3', to: 'site', label: 'coverage' },
      ],
    },
    dataFlow: flow(
      ['CDL rasters', '2016 – 2024'],
      ['Field polygons', 'contiguous regions'],
      ['H3 aggregation', 'per zoom level'],
      ['deck.gl layers', 'over Mapbox'],
      ['Explore rotations', 'region → field'],
    ),
  },

  'restaurant-pos': {
    architecture: {
      layers: [
        [
          { id: 'pos', label: 'POS Terminals', sub: 'React · Context API', kind: 'client' },
          { id: 'dash', label: 'Manager Dashboard', sub: 'React', kind: 'client' },
        ],
        [{ id: 'api', label: 'API + WebSocket', sub: 'Node.js · Express', kind: 'service' }],
        [
          { id: 'pg', label: 'PostgreSQL', sub: 'orders · inventory', kind: 'data' },
          { id: 'views', label: 'Analytics Views', sub: 'materialised', kind: 'data' },
        ],
      ],
      edges: [
        { from: 'pos', to: 'api', label: 'live orders', bi: true },
        { from: 'dash', to: 'api', label: 'REST' },
        { from: 'api', to: 'pg' },
        { from: 'api', to: 'views', label: 'reports' },
      ],
    },
    dataFlow: flow(
      ['Order placed', 'at POS terminal'],
      ['Synced to devices', 'over WebSocket'],
      ['Stock deducted', 'per recipe'],
      ['Low-stock alert', 'below threshold'],
      ['Views refreshed', 'sales metrics'],
      ['Dashboard', 'for management'],
    ),
  },

  rentzen: {
    architecture: {
      layers: [
        [{ id: 'app', label: 'Mobile App', sub: 'React Native', kind: 'client' }],
        [{ id: 'api', label: 'REST API', sub: 'Node.js · Express', kind: 'service' }],
        [
          { id: 'pg', label: 'PostgreSQL', sub: 'properties · leases', kind: 'data' },
          { id: 'stripe', label: 'Stripe', sub: 'rent payments', kind: 'external' },
        ],
      ],
      edges: [
        { from: 'app', to: 'api', label: 'REST · RBAC' },
        { from: 'api', to: 'pg' },
        { from: 'api', to: 'stripe', label: 'webhooks', bi: true },
      ],
    },
    dataFlow: flow(
      ['Property listed', 'by landlord'],
      ['Tenant applies', 'in app'],
      ['Inspection + lease', 'signed digitally'],
      ['Rent charged', 'via Stripe'],
      ['Webhook handled', 'idempotent · retried'],
      ['Status updated', 'landlord dashboard'],
    ),
  },

  tony: {
    architecture: {
      layers: [
        [{ id: 'tg', label: 'Telegram', sub: 'chat interface', kind: 'client' }],
        [{ id: 'bot', label: 'Bot Server', sub: 'Node.js · PM2 · OCI', kind: 'service' }],
        [
          { id: 'router', label: 'Task Router', sub: 'classify → tier', kind: 'service' },
          { id: 'cron', label: 'Cron', sub: 'scheduled tasks', kind: 'infra' },
        ],
        [{ id: 'handlers', label: 'Task Handlers', sub: 'scrape · summarise', kind: 'service' }],
        [
          { id: 'small', label: 'Small Model', sub: 'Ollama · local', kind: 'external' },
          { id: 'medium', label: 'Medium Model', sub: 'routine tasks', kind: 'external' },
          { id: 'large', label: 'Large Model', sub: 'reasoning', kind: 'external' },
        ],
      ],
      edges: [
        { from: 'tg', to: 'bot', bi: true },
        { from: 'bot', to: 'router' },
        { from: 'router', to: 'handlers' },
        { from: 'cron', to: 'handlers' },
        { from: 'handlers', to: 'small' },
        { from: 'handlers', to: 'medium' },
        { from: 'handlers', to: 'large' },
      ],
    },
    dataFlow: flow(
      ['Message sent', 'on Telegram'],
      ['Classified', 'task type'],
      ['Routed to tier', 'small · medium · large'],
      ['Handler runs', 'chains model calls'],
      ['Reply sent', 'sources + confidence'],
    ),
  },

  'nyc-crm': {
    architecture: {
      layers: [
        [
          { id: 'dash', label: 'Agent Dashboard', sub: 'React', kind: 'client' },
          { id: 'sources', label: 'Listing Sources', sub: 'external feeds', kind: 'external' },
        ],
        [
          { id: 'api', label: 'API', sub: 'REST · match scoring', kind: 'service' },
          { id: 'sync', label: 'Listing Sync', sub: 'scheduled · backoff', kind: 'service' },
        ],
        [{ id: 'pg', label: 'PostgreSQL', sub: 'clients · listings', kind: 'data' }],
      ],
      edges: [
        { from: 'dash', to: 'api', label: 'REST' },
        { from: 'sources', to: 'sync', label: 'fetch' },
        { from: 'api', to: 'pg' },
        { from: 'sync', to: 'pg', label: 'upsert' },
      ],
    },
    dataFlow: flow(
      ['Fetch listings', 'multiple sources'],
      ['Normalise + upsert', 'addresses · attributes'],
      ['Agent opens client', 'buyer · renter · …'],
      ['Score listings', 'price · beds · location'],
      ['Ranked matches', 'with match score'],
    ),
  },

  clearpath: {
    architecture: {
      layers: [
        [{ id: 'web', label: 'Web App', sub: 'Next.js · App Router', kind: 'client' }],
        [{ id: 'api', label: 'API', sub: 'NestJS · Render', kind: 'service' }],
        [
          { id: 'pg', label: 'PostgreSQL', sub: 'via Prisma ORM', kind: 'data' },
          { id: 'docs', label: 'Document Storage', sub: 'cloud · OCR indexed', kind: 'infra' },
        ],
      ],
      edges: [
        { from: 'web', to: 'api', label: 'REST' },
        { from: 'api', to: 'pg' },
        { from: 'api', to: 'docs', label: 'upload' },
      ],
    },
    dataFlow: flow(
      ['Shipment created', 'origin details'],
      ['Docs uploaded', 'invoices · B/L'],
      ['OCR + tagged', 'searchable'],
      ['Status tracked', 'origin → delivery'],
      ['Delivered', 'full audit trail'],
    ),
  },

  notiflow: {
    architecture: {
      layers: [
        [{ id: 'prod', label: 'Producers', sub: 'emit notifications', kind: 'client' }],
        [{ id: 'raw', label: 'raw topic', sub: 'Kafka', kind: 'data' }],
        [{ id: 'batcher', label: 'Batching Service', sub: 'size / time window', kind: 'service' }],
        [{ id: 'batched', label: 'batched topic', sub: 'Kafka', kind: 'data' }],
        [{ id: 'workers', label: 'Delivery Workers', sub: 'consumer group', kind: 'service' }],
        [
          { id: 'providers', label: 'Providers', sub: 'email · SMS · push', kind: 'external' },
          { id: 'retry', label: 'retry topic', sub: 'exp. backoff', kind: 'data' },
          { id: 'dlq', label: 'Dead Letter', sub: 'permanent failures', kind: 'data' },
        ],
      ],
      edges: [
        { from: 'prod', to: 'raw' },
        { from: 'raw', to: 'batcher' },
        { from: 'batcher', to: 'batched' },
        { from: 'batched', to: 'workers' },
        { from: 'workers', to: 'providers' },
        { from: 'workers', to: 'retry' },
        { from: 'workers', to: 'dlq' },
      ],
    },
    dataFlow: flow(
      ['Event published', 'to raw topic'],
      ['Batched', 'flush on size / time'],
      ['Worker consumes', 'batched topic'],
      [
        ['Delivered', 'via provider API'],
        ['Retried', 'with backoff'],
        ['Dead-lettered', 'after max retries'],
      ],
    ),
  },

  panticket: {
    architecture: {
      layers: [
        [{ id: 'client', label: 'Client Apps', sub: 'web · mobile', kind: 'client' }],
        [{ id: 'api', label: 'REST API', sub: 'Express · Swagger', kind: 'service' }],
        [
          { id: 'mongo', label: 'MongoDB', sub: 'events · tickets', kind: 'data' },
          { id: 'pay', label: 'Payments', sub: 'gateway', kind: 'external' },
        ],
      ],
      edges: [
        { from: 'client', to: 'api', label: 'REST' },
        { from: 'api', to: 'mongo', label: 'versioned' },
        { from: 'api', to: 'pay', bi: true },
      ],
    },
    dataFlow: flow(
      ['Pick event + tier', '3 ticket tiers'],
      ['Ticket reserved', 'optimistic lock'],
      ['Payment', 'attempted'],
      [
        ['Ticket issued', 'order confirmed'],
        ['Ticket released', 'back to inventory'],
      ],
    ),
  },

  'whatsapp-bot': {
    architecture: {
      layers: [
        [{ id: 'student', label: 'Student', sub: 'on WhatsApp', kind: 'client' }],
        [{ id: 'bot', label: 'Bot Process', sub: 'Node.js · WA Web', kind: 'service' }],
        [
          { id: 'matcher', label: 'Keyword Matcher', sub: '~80% of queries', kind: 'service' },
          { id: 'session', label: 'Session Store', sub: 'last topic', kind: 'data' },
        ],
        [
          { id: 'lms', label: 'LMS Database', sub: 'schedules · deadlines', kind: 'data' },
          { id: 'human', label: 'Human Support', sub: 'fallback', kind: 'external' },
        ],
      ],
      edges: [
        { from: 'student', to: 'bot', bi: true },
        { from: 'bot', to: 'matcher' },
        { from: 'bot', to: 'session' },
        { from: 'matcher', to: 'lms', label: 'lookup' },
        { from: 'matcher', to: 'human', label: 'no match' },
      ],
    },
    dataFlow: flow(
      ['Student messages', 'WhatsApp'],
      ['Context loaded', 'session store'],
      ['Keyword match', 'or extraction'],
      [
        ['Answer sent', 'from LMS data'],
        ['Handed to human', 'fallback'],
      ],
    ),
  },
}

export function getDiagrams(slug: string): ProjectDiagrams | undefined {
  return diagrams[slug]
}
