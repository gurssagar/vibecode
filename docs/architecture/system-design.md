# DevLink System Architecture

## Executive Summary

DevLink is a production-grade remote development tool enabling developers to securely access their local development environment from any device. The system consists of:

- **Desktop Agent (Electron)**: Runs on developer's machine, provides terminal access and port tunneling
- **Mobile App (React Native)**: User's phone interface for remote terminal and web preview
- **Relay Server**: Cloud infrastructure for session management, signaling, and tunnel coordination

## Requirements

### Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-001 | Secure tunnel from mobile to desktop agent | P0 |
| FR-002 | Real-time terminal access via mobile | P0 |
| FR-003 | Port forwarding for local web services | P0 |
| FR-004 | Multi-user authentication and session management | P0 |
| FR-005 | Device pairing and authorization | P0 |
| FR-006 | Session persistence and reconnection | P1 |
| FR-007 | File browsing and transfer | P2 |
| FR-008 | Multi-device support (phone, tablet, web) | P1 |

### Non-Functional Requirements

#### Performance
- **Tunnel latency**: < 50ms for interactive terminal
- **Port forwarding throughput**: > 10 Mbps
- **Reconnection time**: < 3 seconds
- **Mobile app startup**: < 2 seconds

#### Scalability
- **Concurrent tunnels**: 10,000 active sessions
- **Users per agent**: Up to 5 authorized devices
- **Relay server capacity**: 50,000 concurrent connections

#### Availability
- **Target uptime**: 99.9% (8.76 hours/year downtime)
- **RPO**: 1 hour
- **RTO**: 4 hours
- **Graceful degradation**: Local mode when relay unavailable

#### Security
- **Authentication**: JWT with refresh tokens + device keys (ed25519)
- **Authorization**: Role-based (owner, authorized device, guest)
- **Encryption**: TLS 1.3 for signaling, WireGuard for tunnels
- **Compliance**: SOC 2 Type II ready

#### Observability
- **Logging**: Structured JSON to centralized system
- **Metrics**: Real-time tunnel health, latency histograms
- **Tracing**: Distributed tracing for end-to-end requests
- **Alerting**: PagerDuty for critical failures

## High-Level Architecture

```mermaid
graph TB
    subgraph "Developer Machine"
        A1[Electron Agent<br/>Node.js + node-pty]
        A2[HTTP Proxy<br/>Port Forwarding]
        A3[Tunnel Client<br/>WSS/WebRTC]
        A1 --> A2
        A1 --> A3
    end

    subgraph "Cloud Infrastructure"
        B1[API Gateway<br/>Caddy/Envoy]
        B2[Relay Server<br/>Node.js/Fastify]
        B3[Signaling Service<br/>WebSocket]
        B4[Session Manager<br/>Redis]
        B5[(PostgreSQL<br/>User Data)]
        B6[NATS<br/>Message Bus]
        
        B1 --> B2
        B2 --> B3
        B2 --> B4
        B2 --> B5
        B2 --> B6
    end

    subgraph "Mobile Device"
        C1[React Native App]
        C2[Terminal View<br/>xterm.js]
        C3[WebView<br/>Port Preview]
        C1 --> C2
        C1 --> C3
    end

    A3 -.->|WSS/WebRTC| B3
    C1 -.->|WSS/WebRTC| B3
    A3 -.->|Direct P2P| C1
```

## Component Architecture

### 1. Desktop Agent (Electron)

**Technology Stack:**
- **Runtime**: Node.js 20+ (LTS)
- **Framework**: Electron 28+
- **Terminal**: node-pty (native bindings)
- **Proxy**: http-proxy + custom middleware
- **Tunnel**: ws (WebSocket) → WebRTC (upgrade path)

**Core Modules:**

```
desktop-agent/
├── src/
│   ├── main/                    # Electron main process
│   │   ├── index.ts             # Entry point
│   │   ├── tunnel-client.ts     # WebSocket/WebRTC client
│   │   ├── terminal-service.ts  # node-pty wrapper
│   │   ├── proxy-server.ts      # HTTP proxy for ports
│   │   ├── auth-client.ts       # Authentication client
│   │   └── tray-manager.ts      # System tray UI
│   ├── renderer/                # Electron renderer (React)
│   │   ├── App.tsx
│   │   ├── components/
│   │   └── hooks/
│   └── shared/                  # Shared types and utils
├── native/                      # Native modules
│   └── wireguard/               # Optional: embedded WireGuard
├── package.json
└── electron-builder.json
```

**Key Responsibilities:**
1. **Tunnel Client**: Maintains persistent WebSocket connection to relay
2. **Terminal Service**: Spawns PTY sessions, handles resize events
3. **Proxy Server**: Forwards HTTP requests to local ports
4. **Auth Client**: Manages JWT tokens, device registration
5. **System Tray**: Quick status, pairing QR code

### 2. Relay Server

**Technology Stack:**
- **Runtime**: Node.js 20+ with Fastify
- **WebSocket**: @fastify/websocket
- **Database**: PostgreSQL 15+ (Better Auth compatible)
- **Cache**: Redis 7+ (sessions, presence)
- **Message Bus**: NATS (optional, for scaling)
- **Reverse Proxy**: Caddy (automatic HTTPS)

**Architecture Pattern**: Modular monolith with clear separation

```
relay-server/
├── src/
│   ├── core/
│   │   ├── server.ts            # Fastify initialization
│   │   ├── config.ts            # Environment config
│   │   └── logger.ts            # Pino logger setup
│   ├── auth/
│   │   ├── better-auth.ts       # Better Auth integration
│   │   ├── middleware.ts        # JWT verification
│   │   ├── device-keys.ts       # Ed25519 device key management
│   │   └── sessions.ts          # Session management
│   ├── signaling/
│   │   ├── websocket-handler.ts # WebSocket connection management
│   │   ├── message-router.ts    # Route messages between peers
│   │   ├── room-manager.ts      # Tunnel room coordination
│   │   └── presence.ts          # Online status tracking
│   ├── api/
│   │   ├── routes/
│   │   │   ├── users.ts
│   │   │   ├── devices.ts
│   │   │   ├── tunnels.ts
│   │   │   └── sessions.ts
│   │   └── schemas/             # Zod validation schemas
│   ├── websocket/
│   │   ├── agent-protocol.ts    # Agent message protocol
│   │   ├── mobile-protocol.ts   # Mobile message protocol
│   │   └── protocol-types.ts    # Shared types
│   └── infra/
│       ├── database.ts          # PostgreSQL connection
│       ├── redis.ts             # Redis client
│       └── nats.ts              # NATS client (optional)
├── prisma/
│   └── schema.prisma            # Database schema
└── Dockerfile
```

**Key Responsibilities:**
1. **Authentication**: Better Auth integration with custom device key flow
2. **Signaling**: WebSocket hub for agent-mobile pairing
3. **Session Management**: Active tunnel tracking, graceful cleanup
4. **API**: REST endpoints for user/device management

### 3. Mobile App (React Native)

**Technology Stack:**
- **Framework**: React Native 0.73+ (New Architecture)
- **Language**: TypeScript
- **Navigation**: React Navigation 6
- **State**: Zustand + TanStack Query
- **Terminal**: react-native-xterm (or WebView-based)
- **WebSocket**: react-native-websocket
- **Storage**: AsyncStorage + react-native-encrypted-storage

**Architecture:**

```
mobile-app/
├── src/
│   ├── app/
│   │   ├── App.tsx              # Root component
│   │   ├── navigation/          # Navigation setup
│   │   └── providers.tsx        # Context providers
│   ├── features/
│   │   ├── auth/
│   │   │   ├── screens/
│   │   │   │   ├── LoginScreen.tsx
│   │   │   │   └── RegisterScreen.tsx
│   │   │   ├── hooks/
│   │   │   │   └── useAuth.ts
│   │   │   └── store/
│   │   │       └── authStore.ts
│   │   ├── devices/
│   │   │   ├── screens/
│   │   │   │   ├── DevicesListScreen.tsx
│   │   │   │   └── PairDeviceScreen.tsx
│   │   │   └── components/
│   │   │       └── DeviceCard.tsx
│   │   ├── terminal/
│   │   │   ├── screens/
│   │   │   │   └── TerminalScreen.tsx
│   │   │   ├── components/
│   │   │   │   ├── Terminal.tsx
│   │   │   │   └── KeyboardShortcuts.tsx
│   │   │   └── hooks/
│   │   │       └── useTerminal.ts
│   │   └── tunnel/
│   │       ├── screens/
│   │       │   └── PortForwardScreen.tsx
│   │       └── components/
│   │           └── WebPreview.tsx
│   ├── shared/
│   │   ├── api/                 # API client
│   │   ├── websocket/           # WebSocket client
│   │   ├── types/               # Shared TypeScript types
│   │   └── utils/               # Utilities
│   └── config/
│       └── constants.ts
├── ios/                         # iOS native code
├── android/                     # Android native code
└── package.json
```

**Key Responsibilities:**
1. **Authentication**: Login, device registration, token refresh
2. **Device Pairing**: QR code scanning for agent pairing
3. **Terminal**: Real-time shell access with proper keyboard support
4. **Port Preview**: In-app browser for forwarded ports

## Data Flow

### Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant Mobile as Mobile App
    participant Relay as Relay Server
    participant Desktop as Desktop Agent
    participant DB as PostgreSQL

    User->>Mobile: Open app, sign up/login
    Mobile->>Relay: POST /auth/sign-up
    Relay->>DB: Create user (Better Auth)
    Relay-->>Mobile: JWT access + refresh tokens
    
    User->>Desktop: Open Electron app
    Desktop->>Relay: POST /auth/device-register
    Relay-->>Desktop: Device keypair + JWT
    
    User->>Mobile: Tap "Add Device"
    Mobile->>Relay: POST /devices/pair
    Relay-->>Mobile: Pairing token (QR code)
    
    User->>Desktop: Scan QR code
    Desktop->>Relay: POST /devices/pair/verify
    Relay->>DB: Link device to user
    Relay-->>Desktop: Device authorized
    Relay-->>Mobile: Device added notification
```

### Tunnel Establishment Flow

```mermaid
sequenceDiagram
    participant Mobile as Mobile App
    participant Relay as Relay Server
    participant Desktop as Desktop Agent
    participant Redis as Redis

    Mobile->>Relay: WSS connect + JWT auth
    Relay->>Redis: Store mobile connection
    
    Desktop->>Relay: WSS connect + device auth
    Relay->>Redis: Store agent connection
    Relay->>Redis: Check paired devices
    
    alt Direct P2P (WebRTC)
        Relay-->>Desktop: ICE candidates exchange
        Relay-->>Mobile: ICE candidates exchange
        Desktop->>Mobile: Direct WebRTC connection
    else Relay Fallback
        Relay-->>Desktop: Mobile connected notification
        Relay-->>Mobile: Agent online notification
    end
    
    Mobile->>Desktop: Request terminal session (via WSS/WebRTC)
    Desktop-->>Mobile: Terminal data stream
```

### Terminal Session Flow

```mermaid
sequenceDiagram
    participant Mobile as Mobile App
    participant Desktop as Desktop Agent
    participant PTY as node-pty

    Mobile->>Desktop: {"type": "terminal:create", "shell": "bash"}
    Desktop->>PTY: spawn('bash')
    PTY-->>Desktop: PTY handle
    Desktop-->>Mobile: {"type": "terminal:ready", "id": "term-123"}
    
    loop Interactive Session
        Mobile->>Desktop: {"type": "terminal:input", "data": "ls -la\r"}
        Desktop->>PTY: pty.write("ls -la\r")
        PTY-->>Desktop: Output data
        Desktop-->>Mobile: {"type": "terminal:output", "data": "..."}
    end
    
    Mobile->>Desktop: {"type": "terminal:resize", "cols": 80, "rows": 24}
    Desktop->>PTY: pty.resize(80, 24)
```

### Port Forwarding Flow

```mermaid
sequenceDiagram
    participant Mobile as Mobile App
    participant Desktop as Desktop Agent
    participant Proxy as HTTP Proxy
    participant Local as Local Service (:3000)

    Mobile->>Desktop: Request port 3000
    Desktop->>Proxy: Start proxy on random port
    Proxy-->>Desktop: Proxy URL: localhost:random-port
    Desktop-->>Mobile: Forward established
    
    Mobile->>Proxy: GET /api/data (via tunnel)
    Proxy->>Local: GET /api/data
    Local-->>Proxy: JSON response
    Proxy-->>Mobile: JSON response
```

## Security Architecture

### Authentication Layers

1. **User Authentication (Better Auth)**
   - Email/password or OAuth (GitHub, Google)
   - JWT access tokens (15-min expiry)
   - Refresh tokens (7-day expiry)
   - Session management with PostgreSQL

2. **Device Authentication**
   - Ed25519 key pairs per device
   - Device certificate issued on registration
   - Mutual TLS for agent-server communication

3. **Tunnel Security**
   - WebSocket over TLS (WSS) for signaling
   - WebRTC with DTLS for P2P data
   - Optional: WireGuard for kernel-level tunnel

### Authorization Model

```
RBAC Hierarchy:
├── User (root owner)
│   └── Can: Create tunnels, manage devices, revoke access
├── Device (authorized)
│   └── Can: Connect to paired agents, access terminals
└── Guest (temporary)
    └── Can: Access specific shared sessions
```

### Data Protection

| Data Type | Storage | Encryption |
|-----------|---------|------------|
| User credentials | PostgreSQL (Better Auth) | bcrypt hashed |
| Device keys | Local secure storage | Hardware-backed (iOS Keychain/Android Keystore) |
| JWT tokens | Encrypted local storage | AES-256-GCM |
| Session data | Redis | In-memory only, TLS transit |
| Terminal logs | Not stored by default | Ephemeral |

## Deployment Architecture

### Infrastructure (Production)

```mermaid
graph TB
    subgraph "Edge Layer"
        CF[Cloudflare<br/>CDN + DDoS]
    end

    subgraph "Load Balancing"
        C1[Caddy 1<br/>L4 Proxy]
        C2[Caddy 2<br/>L4 Proxy]
    end

    subgraph "Application Layer"
        RS1[Relay Server 1<br/>Node.js]
        RS2[Relay Server 2<br/>Node.js]
        RS3[Relay Server 3<br/>Node.js]
    end

    subgraph "Data Layer"
        PG[(PostgreSQL<br/>Primary)]
        PG_R[(PostgreSQL<br/>Replica)]
        R1[Redis 1<br/>Sentinel]
        R2[Redis 2<br/>Sentinel]
        R3[Redis 3<br/>Sentinel]
    end

    CF --> C1
    CF --> C2
    C1 --> RS1
    C1 --> RS2
    C2 --> RS2
    C2 --> RS3
    RS1 --> PG
    RS2 --> PG
    RS3 --> PG
    PG -.->|Replication| PG_R
    RS1 --> R1
    RS2 --> R2
    RS3 --> R3
```

### Containerization

**Relay Server Dockerfile:**

```dockerfile
FROM node:20-alpine AS base

# Install dependencies
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

# Build
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Production
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 relayuser

COPY --from=builder --chown=relayuser:nodejs /app/dist ./dist
COPY --from=builder --chown=relayuser:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=relayuser:nodejs /app/package.json ./package.json

USER relayuser
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "dist/main.js"]
```

### Kubernetes Manifest (Simplified)

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: relay-server
spec:
  replicas: 3
  selector:
    matchLabels:
      app: relay-server
  template:
    metadata:
      labels:
        app: relay-server
    spec:
      containers:
      - name: relay
        image: devlink/relay-server:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-credentials
              key: url
        - name: REDIS_URL
          valueFrom:
            secretKeyRef:
              name: redis-credentials
              key: url
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
---
apiVersion: v1
kind: Service
metadata:
  name: relay-server
spec:
  selector:
    app: relay-server
  ports:
  - port: 3000
    targetPort: 3000
  type: ClusterIP
```

## Technology Roadmap

### Phase 1: MVP (Months 1-2)
- WebSocket-based tunnel
- Basic terminal via xterm.js
- Simple port forwarding
- Email/password auth (Better Auth)
- Single-region deployment

### Phase 2: Production Ready (Months 3-4)
- OAuth providers (GitHub, Google)
- WebRTC for P2P (STUN/TURN servers)
- Device key authentication
- Multi-region deployment
- Comprehensive logging/metrics

### Phase 3: Enterprise (Months 5-6)
- Embedded WireGuard option
- Team/organization support
- Audit logging
- SSO integration (SAML, OIDC)
- Advanced RBAC

### Phase 4: Scale (Months 7+)
- NATS for message routing
- Horizontal scaling with Redis Cluster
- CDN for static assets
- Edge relay nodes

## Cost Estimation (Monthly)

### Infrastructure (Production)

| Component | Provider | Specs | Cost |
|-----------|----------|-------|------|
| Relay Servers | Hetzner | 3x CPX21 (4 vCPU, 8GB) | $75 |
| PostgreSQL | Supabase | 2 vCPU, 8GB, 100GB | $25 |
| Redis | Upstash | 10GB, replication | $30 |
| CDN + DNS | Cloudflare | Pro plan | $20 |
| TURN Servers | Twilio | Pay-per-use | $10 |
| Monitoring | Datadog | APM + Logs | $70 |
| **Total** | | | **~$230/month** |

### Scale Estimate
- 1,000 active users: ~$230/month
- 10,000 active users: ~$800/month
- 50,000 active users: ~$3,000/month

## Risks and Mitigation

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| WebSocket disconnections | High | Medium | Auto-reconnect with exponential backoff, session persistence in Redis |
| Security vulnerabilities | Critical | Low | Regular audits, bug bounty, dependency scanning |
| High latency for remote users | High | Medium | Global edge deployment, WebRTC P2P fallback |
| Native module compatibility (node-pty) | Medium | Medium | Prebuilt binaries, Electron auto-updater |
| Relay server overload | Medium | Medium | Auto-scaling, rate limiting, connection pooling |

---

*Document Version: 1.0*
*Last Updated: 2026-03-25*
*Status: Draft - Ready for Review*
