# DevLink Project Structure

This document outlines the monorepo structure for the DevLink project.

## Monorepo Layout

```
devlink/
├── apps/
│   ├── desktop-agent/           # Electron desktop application
│   │   ├── src/
│   │   │   ├── main/           # Electron main process
│   │   │   │   ├── index.ts    # Entry point
│   │   │   │   ├── tunnel-client.ts
│   │   │   │   ├── terminal-service.ts
│   │   │   │   ├── proxy-server.ts
│   │   │   │   ├── auth-client.ts
│   │   │   │   └── tray-manager.ts
│   │   │   ├── renderer/       # React UI (Electron renderer)
│   │   │   │   ├── App.tsx
│   │   │   │   ├── index.html
│   │   │   │   ├── components/
│   │   │   │   │   ├── Dashboard/
│   │   │   │   │   ├── TerminalView/
│   │   │   │   │   ├── PortList/
│   │   │   │   │   └── Settings/
│   │   │   │   └── hooks/
│   │   │   ├── preload/        # Electron preload scripts
│   │   │   │   └── index.ts
│   │   │   └── shared/         # Shared types and utils
│   │   ├── assets/             # Icons, images, fonts
│   │   ├── build/              # Build outputs
│   │   ├── native/             # Native module bindings
│   │   │   └── wireguard/      # Optional WireGuard integration
│   │   ├── package.json
│   │   ├── electron-builder.json
│   │   ├── tsconfig.json
│   │   ├── vite.config.ts
│   │   └── README.md
│   │
│   ├── mobile-app/             # React Native mobile application
│   │   ├── src/
│   │   │   ├── app/            # App entry and navigation
│   │   │   │   ├── App.tsx
│   │   │   │   ├── navigation/
│   │   │   │   │   ├── AppNavigator.tsx
│   │   │   │   │   ├── AuthNavigator.tsx
│   │   │   │   │   └── MainNavigator.tsx
│   │   │   │   └── providers.tsx
│   │   │   ├── features/       # Feature-based modules
│   │   │   │   ├── auth/
│   │   │   │   │   ├── screens/
│   │   │   │   │   │   ├── LoginScreen.tsx
│   │   │   │   │   │   ├── RegisterScreen.tsx
│   │   │   │   │   │   └── ForgotPasswordScreen.tsx
│   │   │   │   │   ├── hooks/
│   │   │   │   │   │   └── useAuth.ts
│   │   │   │   │   ├── store/
│   │   │   │   │   │   └── authStore.ts
│   │   │   │   │   └── api/
│   │   │   │   │       └── authApi.ts
│   │   │   │   ├── devices/
│   │   │   │   │   ├── screens/
│   │   │   │   │   │   ├── DevicesListScreen.tsx
│   │   │   │   │   │   ├── PairDeviceScreen.tsx
│   │   │   │   │   │   └── DeviceDetailScreen.tsx
│   │   │   │   │   ├── components/
│   │   │   │   │   │   ├── DeviceCard.tsx
│   │   │   │   │   │   └── QRScanner.tsx
│   │   │   │   │   └── hooks/
│   │   │   │   │       └── useDevices.ts
│   │   │   │   ├── terminal/
│   │   │   │   │   ├── screens/
│   │   │   │   │   │   └── TerminalScreen.tsx
│   │   │   │   │   ├── components/
│   │   │   │   │   │   ├── Terminal.tsx
│   │   │   │   │   │   ├── KeyboardShortcuts.tsx
│   │   │   │   │   │   └── TerminalToolbar.tsx
│   │   │   │   │   └── hooks/
│   │   │   │   │       └── useTerminal.ts
│   │   │   │   └── tunnel/
│   │   │   │       ├── screens/
│   │   │   │       │   ├── PortForwardScreen.tsx
│   │   │   │       │   └── PortDetailScreen.tsx
│   │   │   │       └── components/
│   │   │   │           ├── WebPreview.tsx
│   │   │   │           └── PortList.tsx
│   │   │   ├── shared/         # Shared code
│   │   │   │   ├── api/
│   │   │   │   │   ├── client.ts
│   │   │   │   │   └── interceptors.ts
│   │   │   │   ├── websocket/
│   │   │   │   │   ├── WebSocketManager.ts
│   │   │   │   │   └── hooks/
│   │   │   │   │       └── useWebSocket.ts
│   │   │   │   ├── types/
│   │   │   │   │   ├── auth.ts
│   │   │   │   │   ├── device.ts
│   │   │   │   │   └── tunnel.ts
│   │   │   │   ├── utils/
│   │   │   │   │   ├── storage.ts
│   │   │   │   │   ├── encryption.ts
│   │   │   │   │   └── formatting.ts
│   │   │   │   └── constants/
│   │   │   │       └── config.ts
│   │   │   └── config/
│   │   │       └── constants.ts
│   │   ├── android/            # Android native code
│   │   │   ├── app/
│   │   │   └── build.gradle
│   │   ├── ios/                # iOS native code
│   │   │   ├── DevLink/
│   │   │   └── Podfile
│   │   ├── __tests__/          # Test files
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── metro.config.js
│   │   └── README.md
│   │
│   └── relay-server/           # Node.js relay server
│       ├── src/
│       │   ├── core/           # Core server setup
│       │   │   ├── server.ts   # Fastify initialization
│       │   │   ├── config.ts   # Environment configuration
│       │   │   ├── logger.ts   # Pino logger setup
│       │   │   └── plugins.ts  # Plugin registration
│       │   ├── auth/           # Authentication module
│       │   │   ├── better-auth.ts
│       │   │   ├── middleware.ts
│       │   │   ├── device-keys.ts
│       │   │   └── sessions.ts
│       │   ├── signaling/      # WebSocket signaling
│       │   │   ├── websocket-handler.ts
│       │   │   ├── message-router.ts
│       │   │   ├── room-manager.ts
│       │   │   └── presence.ts
│       │   ├── api/            # REST API routes
│       │   │   ├── routes/
│       │   │   │   ├── users.ts
│       │   │   │   ├── devices.ts
│       │   │   │   ├── tunnels.ts
│       │   │   │   └── health.ts
│       │   │   └── schemas/    # Zod validation schemas
│       │   │       ├── auth.schema.ts
│       │   │       ├── device.schema.ts
│       │   │       └── tunnel.schema.ts
│       │   ├── websocket/      # WebSocket protocols
│       │   │   ├── agent-protocol.ts
│       │   │   ├── mobile-protocol.ts
│       │   │   └── protocol-types.ts
│       │   ├── services/       # Business logic
│       │   │   ├── TunnelService.ts
│       │   │   ├── DeviceService.ts
│       │   │   └── SessionService.ts
│       │   └── infra/          # Infrastructure
│       │       ├── database.ts
│       │       ├── redis.ts
│       │       └── nats.ts
│       ├── prisma/
│       │   ├── schema.prisma   # Database schema
│       │   └── migrations/
│       ├── tests/              # Test suite
│       │   ├── unit/
│       │   ├── integration/
│       │   └── e2e/
│       ├── Dockerfile
│       ├── docker-compose.yml
│       ├── package.json
│       ├── tsconfig.json
│       └── README.md
│
├── packages/                    # Shared packages
│   ├── shared-types/           # Shared TypeScript types
│   │   ├── src/
│   │   │   ├── auth.ts
│   │   │   ├── device.ts
│   │   │   ├── tunnel.ts
│   │   │   ├── terminal.ts
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── shared-utils/           # Shared utilities
│   │   ├── src/
│   │   │   ├── crypto.ts       # Encryption helpers
│   │   │   ├── validation.ts   # Input validation
│   │   │   ├── formatting.ts   # Data formatting
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── shared-protocol/        # WebSocket protocol definitions
│       ├── src/
│       │   ├── messages.ts     # Message types
│       │   ├── constants.ts    # Protocol constants
│       │   └── index.ts
│       ├── package.json
│       └── tsconfig.json
│
├── docs/                        # Documentation
│   ├── architecture/
│   │   ├── README.md
│   │   ├── system-design.md
│   │   ├── diagrams.md
│   │   └── adr/
│   │       ├── adr-001-websocket-tunnel.md
│   │       ├── adr-002-better-auth.md
│   │       ├── adr-003-electron-desktop.md
│   │       ├── adr-004-react-native-mobile.md
│   │       ├── adr-005-redis-sessions.md
│   │       └── adr-006-nodejs-fastify-relay.md
│   ├── api/
│   │   └── openapi.yaml
│   ├── deployment/
│   │   ├── kubernetes/
│   │   ├── docker-compose/
│   │   └── terraform/
│   └── guides/
│       ├── CONTRIBUTING.md
│       ├── DEPLOYMENT.md
│       └── LOCAL_SETUP.md
│
├── infra/                       # Infrastructure as Code
│   ├── terraform/              # Terraform configurations
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── modules/
│   ├── kubernetes/             # K8s manifests
│   │   ├── relay-server/
│   │   ├── postgres/
│   │   └── redis/
│   └── docker/
│       └── Dockerfile.base
│
├── .github/                     # GitHub configuration
│   ├── workflows/
│   │   ├── ci.yml              # Continuous Integration
│   │   ├── cd-relay.yml        # Deploy relay server
│   │   └── release-desktop.yml # Build desktop releases
│   ├── ISSUE_TEMPLATE/
│   └── PULL_REQUEST_TEMPLATE.md
│
├── .opencode/                   # OpenCode agent context
│   └── context.md
│
├── package.json                 # Root package.json (workspaces)
├── turbo.json                   # Turbo repo configuration
├── docker-compose.yml           # Local development stack
├── .gitignore
├── .editorconfig
└── README.md
```

## Package Dependencies

### Root Package.json

```json
{
  "name": "devlink",
  "private": true,
  "workspaces": [
    "apps/*",
    "packages/*"
  ],
  "scripts": {
    "build": "turbo run build",
    "dev": "turbo run dev",
    "test": "turbo run test",
    "lint": "turbo run lint",
    "format": "prettier --write .",
    "typecheck": "turbo run typecheck"
  },
  "devDependencies": {
    "turbo": "^1.11.0",
    "prettier": "^3.1.0",
    "typescript": "^5.3.0"
  }
}
```

## Development Commands

### Start All Services (Local)

```bash
# Start infrastructure (PostgreSQL, Redis)
docker-compose up -d

# Start relay server
cd apps/relay-server && npm run dev

# Start desktop agent
cd apps/desktop-agent && npm run dev

# Start mobile app (iOS)
cd apps/mobile-app && npm run ios

# Start mobile app (Android)
cd apps/mobile-app && npm run android
```

### Build for Production

```bash
# Build all packages
npm run build

# Build specific app
cd apps/relay-server && npm run build
cd apps/desktop-agent && npm run build
cd apps/mobile-app && npm run build:ios && npm run build:android
```

### Testing

```bash
# Run all tests
npm run test

# Run tests for specific app
cd apps/relay-server && npm run test:unit
cd apps/relay-server && npm run test:integration
cd apps/mobile-app && npm run test:e2e
```

## Key Conventions

### File Naming
- **Components**: PascalCase (e.g., `LoginScreen.tsx`)
- **Hooks**: camelCase with `use` prefix (e.g., `useAuth.ts`)
- **Utils**: camelCase (e.g., `formatDate.ts`)
- **Types**: PascalCase (e.g., `AuthTypes.ts`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `API_BASE_URL`)

### Code Organization
- **Feature-based**: Group by feature (auth, devices, terminal)
- **Shared code**: Keep in `packages/` or `shared/` directories
- **API calls**: Centralize in `api/` directories
- **Types**: Co-locate with features or in shared packages

### Git Workflow
- **Main branch**: `main`
- **Feature branches**: `feature/description`
- **PRs**: Required for all changes
- **Commits**: Conventional commits format

## Environment Setup

### Required Tools
- Node.js 20+ LTS
- Docker & Docker Compose
- Git
- VS Code (recommended)

### Mobile Development
- iOS: Xcode 15+, iOS Simulator
- Android: Android Studio, Android SDK

### VS Code Extensions
- ESLint
- Prettier
- TypeScript Hero
- Error Lens
- GitLens

## Quick Start

```bash
# 1. Clone repository
git clone https://github.com/your-org/devlink.git
cd devlink

# 2. Install dependencies
npm install

# 3. Setup environment
cp apps/relay-server/.env.example apps/relay-server/.env
cp apps/desktop-agent/.env.example apps/desktop-agent/.env

# 4. Start infrastructure
docker-compose up -d

# 5. Run database migrations
cd apps/relay-server && npx prisma migrate dev

# 6. Start development
npm run dev
```

## Troubleshooting

See [LOCAL_SETUP.md](./docs/guides/LOCAL_SETUP.md) for common issues and solutions.
