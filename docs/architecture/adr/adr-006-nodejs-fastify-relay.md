# ADR-006: Use Node.js with Fastify for Relay Server

## Status
Accepted

## Context
The relay server handles:
- WebSocket connections (agent + mobile)
- REST API for user/device management
- Authentication (Better Auth integration)
- Message routing between peers
- Session coordination

Must support high concurrency (10K+ connections) with low latency.

## Decision
Use **Node.js** with **Fastify** framework for the relay server.

## Consequences

### Positive
- **Performance**: Fastify is one of the fastest Node.js frameworks (benchmarks)
- **WebSocket support**: @fastify/websocket plugin excellent
- **Ecosystem**: Huge npm selection for needed packages
- **TypeScript**: Full type safety
- **Shared code**: Can share types with Electron/React Native

### Negative
- **Single-threaded**: Requires clustering for CPU-intensive tasks
- **Memory usage**: Higher than Go/Rust
- **Callback complexity**: Async/await helps but still complex

### Neutral
- Can migrate to Go later if performance critical

## Alternatives Considered

### 1. **Go (Gin/Fiber)**
- **Rejected**: Longer development time, less library ecosystem
- **Considered**: Better concurrency, lower memory, single binary
- **Concern**: Team familiarity, websocket libraries

### 2. **Rust (Actix/Axum)**
- **Rejected**: Steep learning curve, longer compile times
- **Considered**: Best performance, memory safety
- **Concern**: Development velocity

### 3. **Deno**
- **Rejected**: Smaller ecosystem, newer runtime
- **Considered**: Native TypeScript, secure defaults
- **Concern**: Maturity, library availability

### 4. **Bun**
- **Rejected**: Very new, potential stability issues
- **Considered**: Faster than Node.js, same ecosystem
- **Concern**: Production readiness

## Architecture

```
Fastify Server
├── Plugins
│   ├── @fastify/websocket
│   ├── @fastify/cors
│   ├── @fastify/rate-limit
│   └── @fastify/jwt
├── Hooks
│   ├── onRequest (auth)
│   ├── preHandler (validation)
│   └── onSend (logging)
├── Routes
│   ├── /auth/* (Better Auth)
│   ├── /api/v1/* (REST API)
│   └── /ws (WebSocket handler)
└── Services
    ├── SignalingService
    ├── SessionService
    └── DeviceService
```

## Performance Optimization

### Clustering

```typescript
import cluster from "cluster";
import os from "os";

if (cluster.isPrimary) {
  const numWorkers = os.cpus().length;
  for (let i = 0; i < numWorkers; i++) {
    cluster.fork();
  }
} else {
  startServer();
}
```

### WebSocket Scale
- Use Redis adapter for multi-instance WebSocket support
- Implement custom load balancing by user hash

## References
- [Fastify Documentation](https://www.fastify.io/)
- [Fastify Benchmarks](https://www.fastify.io/benchmarks/)
- [Node.js Cluster Module](https://nodejs.org/api/cluster.html)
