# DevLink - Comprehensive System Architecture

> **Version:** 1.0  
> **Date:** 2026-03-25  
> **Status:** Draft - MVP Phase  
> **Confidence Level:** HIGH

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [System Architecture Diagram](#2-system-architecture-diagram)
3. [Tech Stack Decisions](#3-tech-stack-decisions)
4. [Database Schema](#4-database-schema)
5. [Authentication Flow](#5-authentication-flow)
6. [Network Architecture](#6-network-architecture)
7. [Security Architecture](#7-security-architecture)
8. [Folder Structure](#8-folder-structure)
9. [API Design](#9-api-design)
10. [Deployment Architecture](#10-deployment-architecture)
11. [Implementation Roadmap](#11-implementation-roadmap)
12. [Risk Analysis & Mitigation](#12-risk-analysis--mitigation)

---

## 1. Executive Summary

DevLink is a secure tunneling platform enabling developers to share local development environments with remote users through a mobile application. The system consists of three primary components:

- **Electron Agent**: Desktop application running on developer machines
- **React Native App**: Mobile interface for remote access
- **Relay Server**: Central coordination and tunneling infrastructure

### Core Value Proposition

Developers can securely expose localhost services, terminals, and development tools to authorized users through the mobile app.

### Architecture Principles
- **Security First**: Multi-layer encryption, zero-trust architecture
- **Progressive Enhancement**: MVP with WebSocket, evolve to WireGuard/WebRTC
- **Developer Experience**: Minimal setup, automatic discovery
- **Scalability**: Stateless design, horizontal scaling ready

---

## 2. System Architecture Diagram

### 2.1 High-Level System Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              DEVLINK PLATFORM                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   ┌──────────────────┐         ┌──────────────────┐                        │
│   │   MOBILE USER    │         │   MOBILE USER    │                        │
│   │  (React Native)  │         │  (React Native)  │                        │
│   └────────┬─────────┘         └────────┬─────────┘                        │
│            │                            │                                   │
│            │     WebSocket (WSS)        │                                   │
│            └────────────┬───────────────┘                                   │
│                         │                                                   │
│                         ▼                                                   │
│   ┌──────────────────────────────────────────────────────────────────┐     │
│   │                    RELAY SERVER CLUSTER                           │     │
│   │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │     │
│   │  │   Node.js    │  │   Node.js    │  │   Node.js    │           │     │
│   │  │   Fastify    │  │   Fastify    │  │   Fastify    │           │     │
│   │  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘           │     │
│   │         └─────────────────┼─────────────────┘                   │     │
│   │                           │                                     │     │
│   │  ┌────────────────────────┴────────────────────────┐           │     │
│   │  │         REDIS CLUSTER (Session Store)            │           │     │
│   │  └──────────────────────────────────────────────────┘           │     │
│   └──────────────────────────────────────────────────────────────────┘     │
│                         │                                                   │
│            ┌────────────┼────────────┐                                     │
│   ┌────────▼──────┐ ┌───▼──────┐ ┌───▼──────┐                             │
│   │  ELECTRON     │ │ ELECTRON │ │ ELECTRON │                             │
│   │    AGENT      │ │  AGENT   │ │  AGENT   │                             │
│   │  (Developer)  │ │(Developer│ │(Developer│                             │
│   └───────────────┘ └──────────┘ └──────────┘                             │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Data Flow Architecture

**Phase 1: Authentication**
1. Mobile authenticates with Better Auth
2. Server validates JWT, creates Redis session
3. Returns access token + WebSocket endpoint

**Phase 2: Device Discovery**
1. Mobile queries /api/devices
2. Server returns online Electron agents
3. Mobile selects target

**Phase 3: Tunnel Establishment**
1. Mobile opens WebSocket to /ws/tunnel/:deviceId
2. Server validates permissions
3. Forwards to Electron agent
4. Agent accepts/rejects

**Phase 4: Data Relay**
```
Mobile ──WSS──▶ Server ──WSS──▶ Agent ──HTTP──▶ localhost:3000
     ◀──WSS───  ◀──WSS───  ◀──HTTP──
```

---

## 3. Tech Stack Decisions

### 3.1 Technology Selection Matrix

| Component | Selected | Alternatives | Rationale |
|-----------|----------|--------------|-----------|
| **Desktop Agent** | Electron + TypeScript | Tauri, Flutter | node-pty support, mature ecosystem |
| **Mobile App** | React Native (Expo) | Flutter, Native | Shared JS ecosystem, OTA updates |
| **Relay Server** | Node.js + Fastify | Express, Go | 3x faster than Express, async/await |
| **Database** | PostgreSQL | MySQL, MongoDB | ACID compliance, JSON support |
| **Cache** | Redis | Memcached | Pub/sub, data structures, proven |
| **Auth** | Better Auth | Auth0, Clerk | Self-hosted, full control, cost-effective |
| **Terminal** | node-pty + xterm.js | Native shells | PTY support, WebSocket streaming |
| **Real-time** | Socket.io | ws, NATS | Fallbacks, rooms, reconnections |

### 3.2 Migration Path: MVP → Production → Scale

**MVP (Months 1-3)**
- Tunnel: WebSocket relay
- Server: Single Node
- Terminal: Basic node-pty

**Production (Months 4-6)**
- + WireGuard kernel tunnels
- + WebRTC for P2P fallback
- + Kubernetes cluster
- + SSO, MFA
- + Read replicas

**Scale (Months 7-12)**
- + Multi-region deployment
- + NATS for signaling
- + ClickHouse for analytics
- + 1M+ connections

---


## 4. Database Schema

### 4.1 Core Tables

#### users
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    email_verified BOOLEAN DEFAULT FALSE,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'developer',
    password_hash VARCHAR(255),
    mfa_enabled BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### devices
```sql
CREATE TABLE devices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    platform VARCHAR(50) NOT NULL,
    version VARCHAR(50) NOT NULL,
    machine_id VARCHAR(255) UNIQUE NOT NULL,
    is_online BOOLEAN DEFAULT FALSE,
    last_seen_at TIMESTAMP WITH TIME ZONE,
    public_key TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### tunnels
```sql
CREATE TABLE tunnels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id UUID NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    local_port INTEGER NOT NULL,
    remote_port INTEGER,
    protocol VARCHAR(20) DEFAULT 'http',
    status VARCHAR(50) DEFAULT 'pending',
    bytes_in BIGINT DEFAULT 0,
    bytes_out BIGINT DEFAULT 0,
    started_at TIMESTAMP WITH TIME ZONE,
    ended_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### permissions
```sql
CREATE TABLE permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_id UUID NOT NULL REFERENCES devices(id) ON DELETE
