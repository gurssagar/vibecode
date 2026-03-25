# DevLink Visual Architecture

## System Context Diagram

```
┌────────────────────────────────────────────────────────────────────────────────┐
│                                 DevLink System                                  │
├────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│   ┌──────────────────┐                              ┌──────────────────┐       │
│   │   Developer      │                              │     Mobile       │       │
│   │   (User)         │                              │    Device        │       │
│   └────────┬─────────┘                              └────────┬─────────┘       │
│            │                                                 │                 │
│            │ 1. Runs Desktop Agent                           │ 2. Opens App    │
│            ▼                                                 ▼                 │
│   ┌──────────────────┐                    ┌──────────────────┐                │
│   │  Electron Agent  │                    │  React Native    │                │
│   │  ┌────────────┐  │                    │  ┌────────────┐  │                │
│   │  │ node-pty   │  │                    │  │ Terminal   │  │                │
│   │  │ ┌────────┐ │  │                    │  │ ┌────────┐ │  │                │
│   │  │ │ bash   │ │  │                    │  │ │xterm.js│ │  │                │
│   │  │ └────────┘ │  │                    │  │ └────────┘ │  │                │
│   │  └────────────┘  │                    │  └────────────┘  │                │
│   │  ┌────────────┐  │                    │  ┌────────────┐  │                │
│   │  │HTTP Proxy  │  │                    │  │  WebView   │  │                │
│   │  │ :3000 ➡ 🔀 │  │                    │  │  Preview   │  │                │
│   │  └────────────┘  │                    │  └────────────┘  │                │
│   │  ┌────────────┐  │                    │  ┌────────────┐  │                │
│   │  │WebSocket   │  │                    │  │WebSocket   │  │                │
│   │  │ Client     │  │                    │  │ Client     │  │                │
│   │  └────────────┘  │                    │  └────────────┘  │                │
│   └────────┬─────────┘                    └────────┬─────────┘                │
│            │                                       │                          │
│            │    ┌─────────────────────────────┐   │                          │
│            └────►      Secure Tunnel (WSS)   ◄───┘                          │
│                 │         ┌───────────┐       │                               │
│                 │         │  Cloud    │       │                               │
│                 │         │  Relay    │       │                               │
│                 │         │  Server   │       │                               │
│                 │         │           │       │                               │
│                 │    ┌────┴────┐ ┌────┴────┐  │                               │
│                 │    │Fastify  │ │Redis    │  │                               │
│                 │    │WebSocket│ │Sessions │  │                               │
│                 │    └────┬────┘ └────┬────┘  │                               │
│                 │    ┌────┴───────────┴────┐  │                               │
│                 │    │   PostgreSQL        │  │                               │
│                 │    │   (Better Auth)     │  │                               │
│                 │    └─────────────────────┘  │                               │
│                 └─────────────────────────────┘                               │
│                                                                                 │
└────────────────────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagram

### 1. Authentication Flow

```
┌─────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Mobile │     │ Relay       │     │ PostgreSQL  │     │ Desktop     │
│  App    │     │ Server      │     │ (BetterAuth)│     │ Agent       │
└────┬────┘     └──────┬──────┘     └──────┬──────┘     └──────┬──────┘
     │                 │                   │                   │
     │ 1. POST /auth/login               │                   │
     │────────────────>│                 │                   │
     │                 │ 2. Validate     │                   │
     │                 │────────────────>│                   │
     │                 │                 │                   │
     │                 │ 3. Return user  │                   │
     │                 │<────────────────│                   │
     │                 │                 │                   │
     │ 4. JWT tokens   │                 │                   │
     │<────────────────│                 │                   │
     │                 │                 │                   │
     │                 │                 │     5. POST /device/register
     │                 │                 │<──────────────────│
     │                 │                 │                   │
     │                 │     6. Create device               │
     │                 │<────────────────┘                   │
     │                 │                 │                   │
     │                 │                 │     7. Device key │
     │                 │                 └──────────────────>│
     │                 │                 │                   │
     │ 8. POST /pair   │                 │                   │
     │────────────────>│                 │                   │
     │                 │                 │                   │
     │ 9. Pairing token│                 │                   │
     │<────────────────│                 │                   │
     │   (QR Code)     │                 │                   │
     │                 │                 │                   │
     │                 │     10. POST /pair/verify           │
     │                 │<────────────────────────────────────│
     │                 │                 │                   │
     │ 11. Device      │                 │                   │
     │    authorized   │                 │                   │
     │<────────────────│                 │                   │
```

### 2. Tunnel Establishment

```
┌─────────┐              ┌──────────────┐              ┌──────────────┐
│ Mobile  │              │ Relay Server │              │ Desktop      │
│         │              │              │              │ Agent        │
└────┬────┘              └──────┬───────┘              └──────┬───────┘
     │                          │                             │
     │ 1. WSS connect + JWT     │                             │
     │─────────────────────────>│                             │
     │                          │                             │
     │                          │ 2. Store connection         │
     │                          │     (Redis)                 │
     │                          │                             │
     │                          │ 3. WSS connect + device key │
     │                          │<────────────────────────────│
     │                          │                             │
     │                          │ 4. Check paired devices     │
     │                          │     (Redis)                 │
     │                          │                             │
     │                          │                             │
     │       ┌──────────────────┴──────────────────┐          │
     │       │      WebRTC P2P (Optional)          │          │
     │       │  5. Exchange ICE candidates         │          │
     │       │  6. Establish direct connection     │          │
     │◄──────┴────────────────────────────────────►│          │
     │                          │                             │
     │ 7. Request terminal      │                             │
     │─────────────────────────>│                             │
     │                          │ 8. Forward to agent         │
     │                          │────────────────────────────>│
     │                          │                             │
     │                          │ 9. Spawn PTY (node-pty)     │
     │                          │                             │
     │                          │                             │
     │ 10. Terminal data        │                             │
     │◄─────────────────────────│                             │
```

### 3. Port Forwarding

```
┌─────────┐     ┌─────────────┐     ┌─────────────┐     ┌──────────────┐
│ Mobile  │     │ Desktop     │     │ HTTP Proxy  │     │ Local        │
│ App     │     │ Agent       │     │             │     │ Service      │
└────┬────┘     └──────┬──────┘     └──────┬──────┘     └───────┬──────┘
     │                 │                   │                     │
     │ 1. Request port 3000                │                     │
     │────────────────>│                   │                     │
     │                 │                   │                     │
     │                 │ 2. Start proxy    │                     │
     │                 │──────────────────>│                     │
     │                 │                   │                     │
     │                 │ 3. Proxy ready    │                     │
     │                 │<──────────────────│                     │
     │                 │                   │                     │
     │ 4. Forward established              │                     │
     │<────────────────│                   │                     │
     │                 │                   │                     │
     │ 5. GET /api/data│                   │                     │
     │────────────────>│                   │                     │
     │                 │                   │                     │
     │                 │ 6. Forward request│                     │
     │                 │──────────────────>│                     │
     │                 │                   │                     │
     │                 │                   │ 7. GET /api/data    │
     │                 │                   │────────────────────>│
     │                 │                   │                     │
     │                 │                   │ 8. JSON response    │
     │                 │                   │<────────────────────│
     │                 │                   │                     │
     │ 9. Return data  │                   │                     │
     │<────────────────│                   │                     │
```

## Deployment Architecture

```
                              ┌──────────────────┐
                              │   Cloudflare     │
                              │   CDN + DNS      │
                              └────────┬─────────┘
                                       │
                                       ▼
                              ┌──────────────────┐
                              │   Caddy          │
                              │   Load Balancer  │
                              └────────┬─────────┘
                                       │
              ┌────────────────────────┼────────────────────────┐
              │                        │                        │
              ▼                        ▼                        ▼
     ┌──────────────┐         ┌──────────────┐         ┌──────────────┐
     │ Relay        │         │ Relay        │         │ Relay        │
     │ Server 1     │         │ Server 2     │         │ Server 3     │
     │              │         │              │         │              │
     │ ┌──────────┐ │         │ ┌──────────┐ │         │ ┌──────────┐ │
     │ │Fastify   │ │         │ │Fastify   │ │         │ │Fastify   │ │
     │ │WebSocket │ │         │ │WebSocket │ │         │ │WebSocket │ │
     │ └──────────┘ │         │ └──────────┘ │         │ └──────────┘ │
     └──────┬───────┘         └──────┬───────┘         └──────┬───────┘
            │                        │                        │
            └────────────────────────┼────────────────────────┘
                                     │
                              ┌──────┴──────┐
                              │   Redis     │
                              │   Cluster   │
                              │   Sentinel  │
                              └──────┬──────┘
                                     │
                              ┌──────┴──────┐
                              │ PostgreSQL  │
                              │ Primary     │
                              │             │
                              └──────┬──────┘
                                     │
                              ┌──────┴──────┐
                              │ PostgreSQL  │
                              │ Replica     │
                              └─────────────┘
```

## Security Layers

```
┌─────────────────────────────────────────────────────────────┐
│ Layer 1: Transport                                          │
│ • TLS 1.3 for all HTTP/WebSocket traffic                    │
│ • Certificate pinning in mobile app                         │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│ Layer 2: Authentication                                     │
│ • Better Auth (JWT + refresh tokens)                        │
│ • Ed25519 device key pairs                                  │
│ • Rate limiting per IP/user                                 │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│ Layer 3: Authorization                                      │
│ • Role-based access control (RBAC)                          │
│ • Device pairing verification                               │
│ • Session timeouts (15 min JWT, 7 day refresh)              │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│ Layer 4: Application                                        │
│ • Input validation (Zod schemas)                            │
│ • SQL injection prevention (Prisma ORM)                     │
│ • XSS protection (React Native built-in)                    │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│ Layer 5: Tunnel                                             │
│ • WebSocket over TLS (WSS)                                  │
│ • Optional: WebRTC with DTLS                                │
│ • Optional: WireGuard (kernel-level)                        │
└─────────────────────────────────────────────────────────────┘
```

## Technology Stack Summary

### Desktop Agent (Electron)
```
Node.js 20+ LTS
├── Electron 28+
├── node-pty (native)
├── http-proxy
├── ws (WebSocket)
└── React (Renderer UI)
```

### Relay Server (Node.js)
```
Node.js 20+ LTS
├── Fastify Framework
├── @fastify/websocket
├── Better Auth
├── Prisma ORM
├── Redis Client
└── PostgreSQL Driver
```

### Mobile App (React Native)
```
React Native 0.73+
├── TypeScript
├── Zustand (State)
├── TanStack Query
├── React Navigation 6
├── xterm.js (Terminal)
└── react-native-websocket
```

### Infrastructure
```
Cloud Infrastructure
├── Caddy (Reverse Proxy)
├── PostgreSQL 15+ (Primary DB)
├── Redis 7+ (Sessions)
├── Docker/Kubernetes
└── Cloudflare (CDN + DNS)
```

## Performance Targets

| Component | Metric | Target |
|-----------|--------|--------|
| Relay Server | P95 Latency | < 20ms |
| WebSocket | Connection Time | < 100ms |
| Terminal | Character Latency | < 50ms |
| Port Forward | Throughput | > 10 Mbps |
| Mobile App | Cold Start | < 2s |
| Desktop Agent | Memory Usage | < 200MB |

## Scaling Roadmap

```
Phase 1 (MVP)
├── Single Relay Instance
├── Single PostgreSQL
├── Single Redis
└── 1,000 Users

Phase 2 (Production)
├── 3 Relay Instances (HAProxy)
├── PostgreSQL + Replica
├── Redis Sentinel
└── 10,000 Users

Phase 3 (Scale)
├── Auto-scaling Relays (K8s)
├── PostgreSQL Cluster
├── Redis Cluster
└── 50,000+ Users
```
