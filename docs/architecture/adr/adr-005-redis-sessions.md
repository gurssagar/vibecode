# ADR-005: Use Redis for Session State Management

## Status
Accepted

## Context
DevLink requires real-time session management:
- Track active agent-mobile connections
- Handle session persistence across reconnects
- Manage presence (online/offline status)
- Rate limiting and throttling
- Temporary message queuing during reconnects

## Decision
Use **Redis** as the primary session state store.

## Consequences

### Positive
- **Sub-millisecond latency**: Critical for real-time operations
- **Pub/Sub**: Built-in for presence updates
- **Data structures**: Sets, sorted sets for connection management
- **TTL support**: Automatic session expiration
- **High availability**: Sentinel or Cluster mode

### Negative
- **Memory limitations**: All data must fit in RAM
- **Persistence trade-offs**: RDB/AOF vs. performance
- **Operational complexity**: Requires monitoring

### Neutral
- Can be replaced with KeyDB or Dragonfly for higher performance

## Data Model

### Session Keys

```
# User sessions
user:sessions:{userId} -> Hash {deviceId, agentId, status}

# Device connections
device:{deviceId}:connections -> Set [connectionIds]
device:{deviceId}:status -> String "online|offline"

# Active tunnels
tunnel:{tunnelId} -> Hash {
  agentDeviceId,
  mobileDeviceId,
  createdAt,
  status
}
tunnels:active -> Set [tunnelIds]

# Presence
presence:{userId} -> Hash {
  lastSeen,
  devices: [deviceIds]
}
```

## Alternatives Considered

### 1. **PostgreSQL with LISTEN/NOTIFY**
- **Rejected**: Higher latency, not designed for high-frequency updates
- **Considered**: Single database, ACID guarantees
- **Concern**: Performance for real-time presence

### 2. **NATS JetStream**
- **Rejected**: Message log model not ideal for session state
- **Considered**: Part of planned message bus
- **Concern**: Key-value store less mature than Redis

### 3. **Memcached**
- **Rejected**: No persistence, limited data structures
- **Considered**: Simpler, very fast
- **Concern**: No pub/sub, clustering

### 4. **Custom In-Memory Store**
- **Rejected**: Replication complexity, data loss risk
- **Considered**: Maximum performance
- **Concern**: Operational nightmare

## Provider Selection

| Provider | Cost (10GB) | Features | Recommendation |
|----------|-------------|----------|----------------|
| **Upstash** | $30/month | Serverless, replication | ✅ Recommended |
| **Redis Cloud** | $37/month | Full Redis features | Alternative |
| **AWS ElastiCache** | $45/month | AWS integration | Enterprise |
| **Self-hosted** | $20/month | Full control | Advanced |

## References
- [Redis Documentation](https://redis.io/documentation)
- [Upstash Serverless Redis](https://upstash.com/)
