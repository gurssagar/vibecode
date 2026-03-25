# DevLink 🚀

**Production-grade remote development tool - Access your local dev environment from anywhere**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![React Native](https://img.shields.io/badge/React_Native-20232A?style=flat&logo=react&logoColor=61DAFB)](https://reactnative.dev/)

## What is DevLink?

DevLink enables developers to securely access their local development environment from any mobile device. Whether you're on a tablet on the couch or your phone on the go, you can:

- 🔐 **Secure Terminal Access** - Full shell access via your mobile device
- 🌐 **Port Forwarding** - Access local web services remotely
- 📱 **Multi-Device Support** - Pair multiple devices with your workstation
- ⚡ **Low Latency** - Optimized for interactive development

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        DevLink System                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐        ┌──────────────┐        ┌────────────┐ │
│  │    Desktop   │◄──────►│    Relay     │◄──────►│   Mobile   │ │
│  │    Agent     │ Tunnel │    Server    │Tunnel  │    App     │ │
│  │  (Electron)  │  WSS   │  (Node.js)   │  WSS   │(React Nat.)│ │
│  └──────────────┘        └──────────────┘        └────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Three Core Components

1. **🖥️ Desktop Agent** (Electron)
   - Runs on your development machine
   - Provides terminal access via `node-pty`
   - Forwards local ports securely
   - System tray integration

2. **📱 Mobile App** (React Native)
   - iOS and Android support
   - Full terminal with `xterm.js`
   - Web preview for forwarded ports
   - QR code pairing

3. **☁️ Relay Server** (Node.js + Fastify)
   - Secure WebSocket hub
   - Better Auth authentication
   - Session management with Redis
   - Horizontal scaling ready

## 🎯 Key Features

| Feature | Description | Status |
|---------|-------------|--------|
| 🔐 Secure Tunnel | WebSocket over TLS (WSS) | ✅ Phase 1 |
| 💻 Terminal Access | Interactive shell via mobile | ✅ Phase 1 |
| 🌐 Port Forwarding | Access local services remotely | ✅ Phase 1 |
| 🔑 Multi-User Auth | Better Auth with device keys | ✅ Phase 1 |
| 📱 Cross-Platform | iOS, Android, macOS, Windows, Linux | ✅ Phase 1 |
| 🚀 WebRTC P2P | Direct peer-to-peer connection | 🔄 Phase 2 |
| 🛡️ WireGuard | Kernel-level secure tunnel | ⏳ Phase 4 |

## 📚 Documentation

### Architecture
- [📖 System Design](./docs/architecture/system-design.md) - Complete architecture documentation
- [🏗️ ADRs](./docs/architecture/adr/) - Architecture Decision Records
- [📊 Diagrams](./docs/architecture/diagrams.md) - Visual architecture diagrams
- [📁 Project Structure](./docs/architecture/project-structure.md) - Monorepo organization

### Quick Links
| Resource | Link |
|----------|------|
| System Requirements | [NFR Checklist](./docs/architecture/system-design.md#non-functional-requirements) |
| Technology Stack | [Stack Summary](./docs/architecture/README.md#technology-stack) |
| Security Model | [Security Architecture](./docs/architecture/system-design.md#security-architecture) |
| Deployment Guide | [Deployment Section](./docs/architecture/system-design.md#deployment-architecture) |
| Cost Estimation | [Cost Section](./docs/architecture/system-design.md#cost-estimation-monthly) |

## 🚀 Getting Started

### Prerequisites

- **Node.js** 20+ LTS
- **Docker** & Docker Compose
- **Git**

For mobile development:
- **iOS**: Xcode 15+, iOS Simulator
- **Android**: Android Studio, Android SDK

### Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/your-org/devlink.git
cd devlink

# 2. Install dependencies
npm install

# 3. Setup environment
cp apps/relay-server/.env.example apps/relay-server/.env
cp apps/desktop-agent/.env.example apps/desktop-agent/.env

# 4. Start infrastructure (PostgreSQL, Redis)
docker-compose up -d

# 5. Run database migrations
cd apps/relay-server && npx prisma migrate dev

# 6. Start development
npm run dev
```

### Development Commands

```bash
# Start all services
npm run dev

# Start specific services
cd apps/relay-server && npm run dev     # Relay server
cd apps/desktop-agent && npm run dev    # Desktop agent
cd apps/mobile-app && npm run ios       # iOS app
cd apps/mobile-app && npm run android   # Android app

# Run tests
npm run test

# Build for production
npm run build
```

## 🛠️ Technology Stack

### Desktop Agent
- **Electron** 28+ - Cross-platform desktop app
- **node-pty** - Native terminal emulation
- **http-proxy** - Port forwarding
- **ws** - WebSocket client

### Relay Server
- **Node.js** 20+ LTS - Runtime
- **Fastify** - High-performance framework
- **Better Auth** - Type-safe authentication
- **PostgreSQL** - Primary database
- **Redis** - Session state & caching
- **Prisma** - Type-safe ORM

### Mobile App
- **React Native** 0.73+ - Cross-platform mobile
- **TypeScript** - Type safety
- **Zustand** - State management
- **TanStack Query** - Server state
- **xterm.js** - Terminal component

### Infrastructure
- **Caddy** - Reverse proxy with auto HTTPS
- **Docker** - Containerization
- **Kubernetes** - Orchestration (production)
- **Cloudflare** - CDN & DNS

## 📊 Performance Targets

| Metric | Target |
|--------|--------|
| Tunnel Latency | < 50ms |
| Terminal Response | < 50ms |
| Reconnection Time | < 3 seconds |
| Mobile App Startup | < 2 seconds |
| Uptime SLA | 99.9% |

## 🗓️ Roadmap

### Phase 1: MVP (Months 1-2) ✅
- [x] WebSocket tunnel (WSS)
- [x] Basic terminal (xterm.js)
- [x] Port forwarding
- [x] Email/password auth (Better Auth)
- [x] Device pairing (QR codes)

### Phase 2: Production (Months 3-4) 🔄
- [ ] OAuth providers (GitHub, Google)
- [ ] WebRTC P2P connections
- [ ] Multi-region deployment
- [ ] Comprehensive monitoring

### Phase 3: Enterprise (Months 5-6) ⏳
- [ ] Team/organization support
- [ ] SAML/OIDC SSO
- [ ] Audit logging
- [ ] Advanced RBAC

### Phase 4: Scale (Months 7+) ⏳
- [ ] WireGuard integration
- [ ] NATS message bus
- [ ] Edge relay nodes
- [ ] CDN optimization

## 🔒 Security

- **TLS 1.3** for all traffic
- **JWT** tokens with 15-minute expiry
- **Ed25519** device key authentication
- **Rate limiting** per IP/user
- **Input validation** with Zod
- **No plaintext secrets** in code

See [Security Architecture](./docs/architecture/system-design.md#security-architecture) for details.

## 💰 Cost Estimation

| Scale | Monthly Cost |
|-------|--------------|
| 1,000 users | ~$230 |
| 10,000 users | ~$800 |
| 50,000 users | ~$3,000 |

See [full cost breakdown](./docs/architecture/system-design.md#cost-estimation-monthly).

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](./docs/guides/CONTRIBUTING.md) for details.

### Development Setup

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Better Auth](https://www.better-auth.com/) - Type-safe authentication
- [Fastify](https://www.fastify.io/) - High-performance framework
- [xterm.js](https://xtermjs.org/) - Terminal emulator
- [node-pty](https://github.com/microsoft/node-pty) - PTY bindings

## 📮 Support

- 📧 Email: support@devlink.dev
- 💬 Discord: [Join our server](https://discord.gg/devlink)
- 🐦 Twitter: [@DevLinkHQ](https://twitter.com/DevLinkHQ)
- 🐛 Issues: [GitHub Issues](https://github.com/your-org/devlink/issues)

---

<p align="center">
  Built with ❤️ by the DevLink team
</p>

<p align="center">
  <a href="https://devlink.dev">Website</a> •
  <a href="https://docs.devlink.dev">Docs</a> •
  <a href="https://blog.devlink.dev">Blog</a>
</p>
