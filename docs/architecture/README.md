# DevLink Architecture Documentation

This directory contains the comprehensive architectural documentation for DevLink - a production-grade remote development tool enabling secure access to local development environments from mobile devices.

## Quick Navigation

### System Overview
- [System Design](./system-design.md) - Complete architecture documentation including requirements, data flow, and deployment

### Architecture Decision Records (ADRs)

| ADR | Decision | Status |
|-----|----------|--------|
| [ADR-001](./adr/adr-001-websocket-tunnel.md) | WebSocket over TLS (WSS) for tunnel layer | ✅ Accepted |
| [ADR-002](./adr/adr-002-better-auth.md) | Better Auth for authentication | ✅ Accepted |
| [ADR-003](./adr/adr-003-electron-desktop.md) | Electron for desktop agent | ✅ Accepted |
| [ADR-004](./adr/adr-004-react-native-mobile.md) | React Native for mobile app | ✅ Accepted |
| [ADR-005](./adr/adr-005-redis-sessions.md) | Redis for session state | ✅ Accepted |
| [ADR-006](./adr/adr-006-nodejs-fastify-relay.md) | Node.js + Fastify for relay server | ✅ Accepted |

## Architecture at a Glance

```
┌─────────────────────────────────────────────────────────────────┐
│                        DevLink System                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐        ┌──────────────┐        ┌────────────┐ │
│  │    Desktop   │◄──────►│    Relay     │◄──────►│   Mobile   │ │
│  │    Agent     │ Tunnel │    Server    │Tunnel  │    App     │ │
│  │  (Electron)  │ WSS    │  (Node.js)   │WSS     │(React Nat.)│ │
│  └──────────────┘        └──────────────┘        └────────────┘ │
│         │                        │                      │       │
│         ▼                        ▼                      ▼       │
│    ┌─────────┐            ┌──────────┐            ┌────────┐    │
│    │node-pty │            │PostgreSQL│            │ xterm  │    │
│    │  Proxy  │            │  Redis   │            │ WebView│    │
│    └─────────┘            └──────────┘            └────────┘    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Technology Stack

### Desktop Agent
- **Runtime**: Node.js 20+ LTS
- **Framework**: Electron 28+
- **Terminal**: node-pty
- **Proxy**: http-proxy
- **Tunnel**: ws (WebSocket client)

### Relay Server
- **Runtime**: Node.js 20+ LTS
- **Framework**: Fastify
- **Auth**: Better Auth (PostgreSQL)
- **Sessions**: Redis
- **WebSocket**: @fastify/websocket

### Mobile App
- **Framework**: React Native 0.73+ (New Architecture)
- **Language**: TypeScript
- **State**: Zustand + TanStack Query
- **Terminal**: react-native-xterm (WebView-based)
- **Navigation**: React Navigation 6

### Infrastructure
- **Reverse Proxy**: Caddy (automatic HTTPS)
- **Database**: PostgreSQL 15+
- **Cache**: Redis 7+
- **Hosting**: Kubernetes / Docker Compose

## Development Phases

### Phase 1: MVP (Months 1-2)
- ✅ WebSocket-based tunnel
- ✅ Basic terminal via xterm.js
- ✅ Simple port forwarding
- ✅ Email/password auth
- ✅ Single-region deployment

### Phase 2: Production Ready (Months 3-4)
- 🔄 OAuth providers (GitHub, Google)
- 🔄 WebRTC for P2P
- 🔄 Device key authentication
- 🔄 Multi-region deployment
- 🔄 Monitoring & logging

### Phase 3: Enterprise (Months 5-6)
- ⏳ Team/organization support
- ⏳ Audit logging
- ⏳ SSO integration
- ⏳ Advanced RBAC

### Phase 4: Scale (Months 7+)
- ⏳ WireGuard integration
- ⏳ NATS message bus
- ⏳ Edge relay nodes

## Key Metrics

| Metric | Target |
|--------|--------|
| Tunnel Latency | < 50ms |
| Reconnection Time | < 3 seconds |
| Uptime SLA | 99.9% |
| Concurrent Tunnels | 10,000+ |
| App Startup | < 2 seconds |

## Cost Estimate

| Scale | Monthly Cost |
|-------|--------------|
| 1,000 users | ~$230 |
| 10,000 users | ~$800 |
| 50,000 users | ~$3,000 |

## Next Steps

1. **Review Architecture**: Stakeholders review system-design.md
2. **Setup Repository**: Create monorepo structure
3. **Bootstrap Phase 1**: Implement MVP components
4. **Security Audit**: Review auth and tunnel security
5. **Load Testing**: Validate relay server capacity

## Contributing

When proposing architectural changes:
1. Create a new ADR following the template in [adr-template.md](./adr/adr-template.md)
2. Update relevant sections in system-design.md
3. Request review from architecture team

## References

- [Better Auth](https://www.better-auth.com/)
- [Fastify](https://www.fastify.io/)
- [Electron](https://www.electronjs.org/)
- [React Native](https://reactnative.dev/)
- [Redis](https://redis.io/)
