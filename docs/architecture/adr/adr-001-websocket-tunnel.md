# ADR-001: Use WebSocket over TLS (WSS) for Initial Tunnel Layer

## Status
Accepted

## Context
DevLink requires a secure communication channel between the desktop agent and mobile app. The tunnel must support real-time bidirectional communication for terminal sessions and port forwarding. We need to balance security, performance, and implementation complexity.

Key requirements:
- Low latency for interactive terminal use
- Works through corporate firewalls and NAT
- Supports mobile networks with changing IPs
- Secure against eavesdropping and MITM attacks

## Decision
Use **WebSocket over TLS (WSS)** as the initial tunnel layer for DevLink.

## Consequences

### Positive
- **Universal compatibility**: Works through all firewalls and proxies (port 443)
- **Simple implementation**: Well-supported in Node.js, Electron, and React Native
- **Fast MVP delivery**: Can ship quickly without complex native modules
- **Debugging friendly**: Easy to inspect with standard tools (browser dev tools, tcpdump)
- **Proven technology**: Battle-tested in production systems (Slack, Discord)

### Negative
- **Higher latency than UDP**: TCP head-of-line blocking affects real-time performance
- **Relay dependency**: All traffic goes through server (until WebRTC upgrade)
- **Connection overhead**: TCP + TLS handshake for each session
- **Battery drain**: Keep-alive on mobile requires careful management

### Neutral
- Will be upgraded to WebRTC for P2P in Phase 2
- Can coexist with future WireGuard implementation

## Alternatives Considered

### 1. **WebRTC (Direct P2P)**
- **Rejected**: Complex signaling setup, NAT traversal issues in corporate networks
- **Considered**: Lower latency, no relay bandwidth costs
- **Plan**: Implement in Phase 2 after stable WSS foundation

### 2. **WireGuard**
- **Rejected**: Requires kernel module or userspace implementation, complex on mobile
- **Considered**: Best-in-class performance, modern crypto
- **Plan**: Evaluate for Phase 4 enterprise feature

### 3. **Raw TCP + TLS**
- **Rejected**: Harder to proxy through firewalls, no built-in message framing
- **Considered**: Lower overhead than WebSocket

### 4. **QUIC (HTTP/3)**
- **Rejected**: Limited library support, especially in React Native
- **Considered**: Better performance than TCP, built-in security
- **Plan**: Revisit when ecosystem matures

## References
- [WebSocket RFC 6455](https://tools.ietf.org/html/rfc6455)
- [WebSocket Security Best Practices](https://devcenter.heroku.com/articles/websocket-security)
- Internal RFC: Tunnel Protocol Selection (2026-03-20)
