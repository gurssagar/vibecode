# Project Context

## Environment
- **Language**: TypeScript (Node.js)
- **Runtime**: Node.js 20+ LTS
- **Build**: npm/yarn workspaces
- **Test**: Jest (backend), Detox (mobile)
- **Package Manager**: npm / yarn

## Project Type
- [ ] Library/Package
- [x] Application (Desktop + Mobile)
- [ ] Microservice
- [x] Monorepo (3 packages: relay-server, desktop-agent, mobile-app)
- [ ] Other: [describe]

## DevLink Architecture Overview

DevLink is a production-grade remote development tool with three main components:

1. **Desktop Agent (Electron)** - Runs on developer machine
2. **Mobile App (React Native)** - User's phone interface
3. **Relay Server (Node.js/Fastify)** - Cloud infrastructure

## Key Technologies

### Desktop Agent
- Electron 28+ with Node.js
- node-pty for terminal access
- http-proxy for port forwarding
- WebSocket client for tunnel

### Relay Server
- Fastify framework
- Better Auth for authentication
- PostgreSQL for data
- Redis for sessions
- WebSocket support

### Mobile App
- React Native (New Architecture)
- TypeScript
- Zustand + TanStack Query
- xterm.js for terminal

## Infrastructure
- Caddy reverse proxy (auto HTTPS)
- PostgreSQL 15+
- Redis 7+
- Docker/Kubernetes deployment

## Conventions

### Naming
- Files: kebab-case (e.g., `auth-service.ts`)
- Components: PascalCase (e.g., `LoginScreen.tsx`)
- Functions: camelCase (e.g., `handleLogin`)
- Constants: UPPER_SNAKE_CASE

### Imports
- Absolute imports preferred
- Group imports: external → internal → relative
- Type imports use `import type`

### Error Handling
- Use Result pattern for expected errors
- Throw for unexpected errors
- Always log with context

### Testing
- Unit tests for services/hooks
- Integration tests for API
- E2E tests for critical flows

## Architecture Documents

All architecture documentation is in `/docs/architecture/`:
- `system-design.md` - Complete architecture
- `adr/` - Architecture Decision Records
- `README.md` - Quick navigation

## Current Status

**Phase**: Architecture Complete, Ready for Implementation

**MVP Scope**:
- [ ] WebSocket tunnel
- [ ] Terminal access
- [ ] Port forwarding
- [ ] Basic auth
- [ ] Device pairing

## Notes

- Better Auth chosen for type-safe authentication
- WebSocket (WSS) chosen for Phase 1 tunnel (upgradable to WebRTC/WireGuard)
- Redis for session state (sub-ms latency)
- Electron for desktop (cross-platform + node-pty)
- React Native for mobile (cross-platform + native performance)

## Security Requirements

- TLS 1.3 for all traffic
- JWT with 15-min expiry
- Device key authentication (ed25519)
- Rate limiting
- Input validation (Zod)
- No plaintext secrets in code
